import { map, Observable, switchMap, tap } from "rxjs";

import { Component, EventEmitter, Inject, OnInit, Output } from "@angular/core";
import { FormBuilder } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DownloadedReportEnum } from "@shared/enums/downloaded-report.enum";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { ICommonFilters, ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IWardFilters } from "@shared/models/interfaces/http/IWardSetupWard";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { CorpPatientBillingCodeWrapperService } from "@shared/services/local-services/wrapper/corp-patient-billing-code-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { PayerTypeWrapperService } from "@shared/services/local-services/wrapper/payer-type-wrapper.service";
import { WardSetupWrapperService } from "@shared/services/local-services/wrapper/ward-setup-wrapper.service";

import { FieldMappingsService } from "../../shared/services/field-mappings.service";

interface FilterFields {
	[key: string]: any;
}

interface DisplayField {
	key: string;
	value: any;
	displayType?: string;
}

@Component({
	selector: "app-download-view-condition",
	templateUrl: "./download-view-condition.component.html",
	styleUrls: ["./download-view-condition.component.scss"]
})
export class DownloadViewConditionComponent extends BaseComponent implements OnInit {
	public isLoading = false;
	public filterData: any;
	public displayFields: DisplayField[] = [];
	public isReady = false;

	@Output() downloadReport = new EventEmitter<string>();
	organizationUuid: string;

	constructor(
		@Inject(MAT_DIALOG_DATA)
		public data: {
			data: any;
		},
		private fb: FormBuilder,
		private formService: FormService,
		private translocoService: TranslocoService,
		private matDialogRef: MatDialogRef<DownloadViewConditionComponent>,
		private sharedWrapperService: SharedWrapperService,
		private utilityService: UtilityService,
		private fieldMappingsService: FieldMappingsService,
		private hospitalSVC: HospitalWrapperService,
		private opdWrapperService: OpdWrapperService,
		private autocompleteService: AutocompleteService,
		private companySVC: CompanyWrapperService,
		private corpPatientBillingCodeWrapperService: CorpPatientBillingCodeWrapperService,
		private payerTypeWrapperService: PayerTypeWrapperService,
		private masterDataService: MasterDataService,
		private wardSetupWrapperService: WardSetupWrapperService
	) {
		super();
	}

	ngOnInit(): void {
		this.getCompanyDetails();
		this.loadData();
		this.isReady = this.data?.data.status === DownloadedReportEnum.READY;
	}

	loadData(): void {
		const reportType = this.data.data.reportName;
		const rawData = JSON.parse(this.data.data.filter);
		// this.filterData = this.filterAndSortJSONKeys(rawData, reportType);
		const filteredData = this.filterAndSortJSONKeys(rawData, reportType);
		// this.displayFields = this.processDisplayFields(filteredData);
		this.processDisplayFields(filteredData);
	}

	filterAndSortJSONKeys(data: any, reportType: string): FilterFields {
		const filteredData: FilterFields = {};
		const mapping = this.fieldMappingsService.getFieldMappings(reportType);

		Object.keys(mapping).forEach(field => {
			const displayName = mapping[field];
			if (data.hasOwnProperty(field)) {
				filteredData[displayName] = data[field];
			}
		});

		return filteredData;
	}

	async processDisplayFields(filteredData: FilterFields): Promise<void> {
		const fields = Object.keys(filteredData).map(key => ({
			key,
			value: filteredData[key],
			displayType: this.getDisplayType(key)
		}));

		for (const field of fields) {
			if (field.key === "institution") {
				const institutionIds = [].concat(fields.find(field => field.key === "institution")?.value || []);
				if (institutionIds && institutionIds.length > 0) {
					const filters = { q: { filters: { idUlids: institutionIds } } };
					const institutionTitles = await this.getAllHospitalTitles(filters).toPromise();
					const titleFieldIndex = fields.findIndex(field => field.key === "institution");
					fields[titleFieldIndex].value = institutionTitles.map((option: { title: any }) => option.title);
				}
			} else if (field.key === "department") {
				// const departmentIds = fields.find(field => field.key === "department")?.value;
				const departmentIds = [].concat(fields.find(field => field.key === "department")?.value || []);
				if (departmentIds && departmentIds.length > 0) {
					const filters = { q: { filters: { idUlids: departmentIds } } };
					const departmentTitles = await this.getDepartmentTitles(filters).toPromise();
					const titleFieldIndex = fields.findIndex(field => field.key === "department");
					fields[titleFieldIndex].value = departmentTitles.map((option: { title: any }) => option.title);
				}
			} else if (field.key === "station") {
				const stationIds = field.value;
				if (stationIds && stationIds.length > 0) {
					const pageConfig: ICommonFilters = { q: { filters: { idUlids: stationIds } } };
					try {
						const stationResults = await this.stations(pageConfig).toPromise();
						const matchedValues = stationResults!
							.filter(station => stationIds.includes(station.data.idUlid))
							.map(station => station.value);

						const titleFieldIndex = fields.findIndex(f => f.key === "station");
						fields[titleFieldIndex].value = matchedValues;
					} catch (error) {
						console.error("Error processing stations:", error);
					}
				}
			} else if (field.key === "doctor") {
				const doctorIds: string[] = [].concat(field.value);
				const doctorResults = await Promise.all(
					doctorIds.map((doctorId: string) => this.doctorListApi({ q: { filters: { idUlid: doctorId } } }).toPromise())
				);
				const flattenedDoctors = doctorResults.flat().map(doctor => ({
					id: doctor?.data.idUlid as string,
					fullName: doctor?.data.fullNameWithInitial ?? "Unknown Doctor"
				}));
				const matchedDoctors = flattenedDoctors.filter(doctor => {
					return doctorIds.includes(doctor.id);
				});
				if (matchedDoctors.length > 0) {
					const titleFieldIndex = fields.findIndex(f => f.key === "doctor");
					fields[titleFieldIndex].value = matchedDoctors.map(doctor => doctor.fullName) ?? "-";
				}
			} else if (field.key === "patient_billing_code") {
				const patientBillingCode = fields.find(field => field.key === "patient_billing_code")?.value;
				if (patientBillingCode && patientBillingCode.length > 0) {
					const filters = { search_in: "code_id", search_text: patientBillingCode };
					const patientBillingCodeName = await this.getBillingCodeName(filters).toPromise();
					const titleFieldIndex = fields.findIndex(field => field.key === "patient_billing_code");
					fields[titleFieldIndex].value = patientBillingCodeName;
				}
			} else if (field.key === "sex") {
				const sexId = parseInt(field.value, 10);
				const genderData = await this.getGenderEnumData().toPromise();
				if (genderData) {
					const matchedGender = genderData.find(gender => gender.idInt === sexId);
					const titleFieldIndex = fields.findIndex(f => f.key === "sex");
					fields[titleFieldIndex].value = matchedGender.label;
				}
			} else if (field.key === "ward") {
				const wardIds = [].concat(field.value).map(Number);
				this.wardListApi({ ward_ids: wardIds })
					.toPromise()
					.then(wards => {
						const titleFieldIndex = fields.findIndex(f => f.key === "ward");
						const matchedWards = wards.filter((ward: { id: number }) => wardIds.includes(ward.id));
						if (matchedWards.length > 0)
							fields[titleFieldIndex].value = matchedWards.map((ward: { ward_name: any }) => ward.ward_name).join(", ");
					});
			}
		}

		this.displayFields = fields;
	}

	private getCompanyDetails(): void {
		this.companySVC
			.getFirstCompanyDetails()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: data => {
					if (!data.idUlid) return;
					this.organizationUuid = data.idUlid;
				}
			});
	}

	getAllHospitalTitles(filters: ICustomFilters | undefined): Observable<any> {
		return this.hospitalSVC
			.getAllHospitalsForAutoComplete(filters)
			.pipe(map(options => options.map(option => option.data)));
	}

	getDepartmentTitles(filters: ICustomFilters | undefined): Observable<any> {
		return this.opdWrapperService
			.getDepartmentForAutoComplete(filters)
			.pipe(map(options => options.map(option => option.data)));
	}

	stations = (pageConfig: ICommonFilters) => {
		return this.autocompleteService.getMasterType(MasterDataEnum.FACILITY_RESOURCE_TYPES).pipe(
			tap(response => {
				const resourceTypeId = response.filter(value => value.value === FacilityResourceTypesEnum.NURSE_STATION)[0].id;
				pageConfig.q.filters = {
					facilityResourceType: resourceTypeId as number,
					status: true
				};
			}),
			switchMap(() => this.opdWrapperService.getAllNurseStationsForAutoComplete(pageConfig))
		);
	};

	doctorListApi = (pageConfig: ICommonFilters) => {
		return this.opdWrapperService.getAllDoctorListForAutocomplete(this.organizationUuid ?? "", pageConfig);
	};

	getBillingCodeName(filter: ICommonFiltersV2 | undefined): Observable<any> {
		return this.corpPatientBillingCodeWrapperService.getatientBillingItemAutocomplete(filter).pipe(
			map((response: any) => {
				if ("content" in response && Array.isArray(response.content)) {
					return response.content.map((option: { data: { english_name: any } }) => option.data.english_name);
				}
				return [];
			})
		);
	}

	getGenderEnumData(): Observable<any[]> {
		return this.masterDataService.getMasterTypes(MasterDataEnum.GENDER).pipe(
			map(response => {
				return response.items || [];
			})
		);
	}

	public wardListApi = (pageConfig: IWardFilters | any) => {
		return this.wardSetupWrapperService.getAllWardForAutoComplete(pageConfig).pipe(
			map((response: any) => {
				if ("content" in response && Array.isArray(response.content)) {
					return response.content.map((option: { data: any }) => option.data);
				}
				return [];
			})
		);
	};

	getDisplayType(key: string): string {
		const checkboxFields = [
			"visit_type",
			"patient_type",
			"service_type",
			"payment_type",
			"visit_status",
			"billing_status",
			"request_status",
			"ward_status",
			"bed_status",
			"occupancy_status",
			"priority",
			"appointment_status",
			"item_type_order_status",
			"payment_method"
		];
		return checkboxFields.includes(key) ? "checkbox" : "default";
	}

	isArray(value: any): boolean {
		return Array.isArray(value);
	}

	isObject(value: any): boolean {
		return typeof value === "object" && value !== null && !Array.isArray(value);
	}

	formatDate(dateInfo: any): string {
		if (typeof dateInfo === "string") {
			return dateInfo;
		} else if (this.isObject(dateInfo)) {
			if (dateInfo.type === "exact" && dateInfo.date) {
				return dateInfo.date;
			} else if (dateInfo.date_from && dateInfo.date_to) {
				return `${dateInfo.date_from} to ${dateInfo.date_to}`;
			} else if (dateInfo.date_from) {
				return `From ${dateInfo.date_from}`;
			} else if (dateInfo.date_to) {
				return `Until ${dateInfo.date_to}`;
			}
		}
		return "-";
	}

	formatObject(obj: any): string {
		return Object.entries(obj)
			.map(([key, value]) => `${key}: ${value}`)
			.join(", ");
	}

	formatBoolean(value: any): string {
		return value === true ? "Yes" : value === false ? "No" : value;
	}

	getObjectKeys(obj: any): string[] {
		return Object.keys(obj);
	}

	isDateKey(key: string): boolean {
		const datePattern = /date/i;
		return datePattern.test(key);
	}

	onDownloadButtonClick(): void {
		this.downloadReport.emit(this.data.data);
	}

	public translateField(key: string): string {
		return this.translocoService.translate(key, {}, "report");
	}
}
