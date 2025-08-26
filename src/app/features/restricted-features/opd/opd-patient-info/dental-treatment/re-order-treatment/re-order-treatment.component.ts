import { AfterViewInit, Component, Inject, OnInit } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ShortcutEnum } from "@shared/enums/shortcut.enum";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IDentalFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AppointmentWrapperService } from "@shared/services/local-services/wrapper/appointment-wrapper.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { finalize, of } from "rxjs";
import { getFullName } from "@shared/functions/translation.functions";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { DentalTreatmentViewModel } from "@shared/models/view/dental-treatment.view";
import _ from "lodash";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { ScrollTypeEnum } from "@shared/enums/scroll-type.enum";

@Component({
	selector: "app-re-order-treatment",
	templateUrl: "./re-order-treatment.component.html",
	styleUrls: ["./re-order-treatment.component.scss"]
})
export class ReOrderTreatmentComponent extends BaseComponent implements OnInit, AfterViewInit {
	isLoading: boolean = false;
	isFilterLoading: boolean = false;
	public isFilterOpen: boolean = false;
	columns: any = [];
	data: any[] = [
		{
			treatment_name: "Treatment 1",
			diagnosis_name: "Diagnosis 1",
			note: "Test Note"
		},
		{
			treatment_name: "Treatment 2",
			diagnosis_name: "Diagnosis 2",
			note: "Test Note"
		},
		{
			treatment_name: "Treatment 3",
			diagnosis_name: "Diagnosis 3",
			note: "Test Note"
		}
	];
	isFilterEmpty: boolean = true;
	public totalItems: number;
	public statusEnum = StatusEnum;
	public pageConfigV2: IDentalFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		sort_as: "asc",
		sort_on: "visit_id"
	};

	pageConfigV1: ICommonFilters = {
		q: {
			filters: {},
			searches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};
	public shortcutEnum = ShortcutEnum;
	patientId: string;
	visitList: any[];
	opdFilterSelected: boolean = false;
	ipdFilterSelected: boolean = false;
	treatmentList: DentalTreatmentViewModel[];
	groupedTreatmentList: any = [];
	visitNumbers: string[];
	visitOriginType: any[] = [];
	selectedRows: any = [];
	selectedEntireRows: any = [];
	scrollEnum = ScrollTypeEnum;
	isNextPageExist: boolean = false;
	languageOptions: any = [
		{
			id: 1,
			value: "TH",
			data: null
		},
		{
			id: 2,
			value: "EN",
			data: null
		}
	];

	constructor(
		public dialogRef: MatDialogRef<ReOrderTreatmentComponent>,
		private translocoService: TranslocoService,
		private appointmentWrapperService: AppointmentWrapperService,
		private utilityService: UtilityService,
		private opdWrapperService: OpdWrapperService,
		private autocompleteService: AutocompleteService,
		@Inject(MAT_DIALOG_DATA)
		public dataSet: {
			patientId: string;
			visitDetail: any;
		}
	) {
		super();
	}

	get pageNumber(): number {
		return (this.pageConfigV2.page_no as number) || 1;
	}

	ngOnInit() {
		this.scrollListener(this.scrollEnum.DENTAL_TREATMENT, this.totalItems, 15, () => {
			this.getDentalTreatments(true);
		});
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.getVisitType();
			this.getPatientVisits();
			this.getDentalTreatments();
		}, TABLE_LOAD_DELAY);
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: of("Dental treatment"),
				valueFieldPath: ["service_id", "item_name_english"],
				fieldId: "treatment_name",
				width: "40%",
				sortable: true,
				visible: true
			},
			{
				columnLabel: of("Diagnosis"),
				valueFieldPath: ["service_id", "diagnosis_obj"],
				fieldId: "diagnosis_name",
				width: "40%",
				visible: true
			},
			{
				columnLabel: of("Note"),
				valueFieldPath: ["note"],
				fieldId: "note",
				width: "20%",
				visible: true
			}
		];
	}

	public toggleVisitFilter() {
		this.isFilterOpen = true;
	}

	isMyVisitChange(isChange: any) {
		if (isChange.checked) {
			if (this.pageConfigV1.q.filters) {
				this.pageConfigV1.q.filters = {
					...this.pageConfigV1.q.filters,
					primaryDoctorIdUlid: this.dataSet.visitDetail.doctor.idUlid.toString()
				};
			}
		} else {
			if (this.pageConfigV1.q.filters) {
				delete this.pageConfigV1.q.filters.primaryDoctorIdUlid;
			}
		}
		this.getPatientVisits();
	}

	onSelectOpd(isSelected: boolean) {
		this.opdFilterSelected = isSelected;
		let opdOriginId = this.visitOriginType.find(origin => origin.value === "OPD")?.id;
		let ids: any = [];
		if (this.pageConfigV1.q.filters) {
			ids = this.pageConfigV1.q.filters.visitOrigin || [];
			ids = [...new Set([...ids, opdOriginId])];
		}

		if (this.opdFilterSelected) {
			this.pageConfigV1.q.filters = { ...this.pageConfigV1.q.filters, visitOrigin: ids };
		} else {
			if (this.pageConfigV1.q.filters) {
				let existingIds: any = this.pageConfigV1.q.filters.visitOrigin;
				let finalIds = existingIds.filter((item: any) => item !== opdOriginId);
				if (!this.ipdFilterSelected) {
					delete this.pageConfigV1.q.filters.visitOrigin;
				} else {
					this.pageConfigV1.q.filters.visitOrigin = finalIds;
				}
			}
		}
		this.getPatientVisits();
	}

	onSelectIpd(isSelected: boolean) {
		this.ipdFilterSelected = isSelected;
		let ipdOriginId = this.visitOriginType.find(origin => origin.value === "IPD")?.id;
		let ids: any = [];
		if (this.pageConfigV1.q.filters) {
			ids = this.pageConfigV1.q.filters.visitOrigin || [];
			ids = [...new Set([...ids, ipdOriginId])];
		}

		if (this.ipdFilterSelected) {
			this.pageConfigV1.q.filters = { ...this.pageConfigV1.q.filters, visitOrigin: ids };
		} else {
			if (this.pageConfigV1.q.filters) {
				let existingIds: any = this.pageConfigV1.q.filters.visitOrigin;
				let finalIds = existingIds.filter((item: any) => item !== ipdOriginId);
				if (!this.opdFilterSelected) {
					delete this.pageConfigV1.q.filters.visitOrigin;
				} else {
					this.pageConfigV1.q.filters.visitOrigin = finalIds;
				}
			}
		}
		this.getPatientVisits();
	}

	getDoctorName(data: any) {
		return getFullName("", data.firstName, data.middleName, data.lastName);
	}

	private getVisitType() {
		this.autocompleteService.getMasterType(MasterDataEnum.VISIT_ORIGIN).subscribe({
			next: response => {
				this.visitOriginType = response;
			}
		});
	}

	public rowSelectionChanged(data: DentalTreatmentViewModel[], visitNumber: string) {
		let index = this.selectedRows.findIndex((row: any) => row.visitNumber == visitNumber);
		if (this.selectedRows.length && index != -1) {
			this.selectedRows[index].treatments = data;
		} else {
			this.selectedRows.push({ visitNumber: visitNumber, treatments: data });
		}
	}

	getPatientVisits() {
		this.isFilterLoading = true;
		if (this.pageConfigV1.q.filters)
			this.pageConfigV1.q.filters.currentVisitId = [this.dataSet.visitDetail.visitIdUlid];

		this.appointmentWrapperService
			.getPatientVisit(this.dataSet.patientId, this.pageConfigV1)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isFilterLoading = false))
			)
			.subscribe({
				next: response => {
					this.visitList = response;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	onDialogClose() {
		this.pageConfigV2.page_no = 1;
		this.isNextPageExist = false;
	}

	getDentalTreatments(isScrolled: boolean = false) {
		if (isScrolled && !this.isNextPageExist) return;
		if (this.isNextPageExist) (this.pageConfigV2.page_no as number) += 1;

		this.isLoading = true;
		this.pageConfigV2.patient_uuid = this.dataSet.patientId;
		this.opdWrapperService
			.getAllDentalTreatment(this.pageConfigV2)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (response && response.content) {
						const currentResponse = response?.content
							? response.content.filter(row => row.visit_id != this.dataSet.visitDetail.visitId)
							: [];

						this.isNextPageExist = currentResponse.length >= (this.pageConfigV2?.page_size as number);
						this.treatmentList = isScrolled ? this.treatmentList.concat(currentResponse) : [...currentResponse];
						this.totalItems = response.total_elements ?? 0;

						this.groupedTreatmentList = _.groupBy(this.treatmentList, "visit_id");
						this.visitNumbers = Object.keys(this.groupedTreatmentList);
						let currentVisitIndex = this.visitNumbers.findIndex(
							number => number === String(this.dataSet.visitDetail.visitId)
						);
						if (currentVisitIndex != -1) this.visitNumbers.splice(currentVisitIndex, 1);
					} else {
						this.isNextPageExist = false;
						this.treatmentList = [];
						this.visitNumbers = [];
						this.totalItems = 0;
					}
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data),
				complete: () => (this.isLoading = false)
			});
	}

	clearFilter() {
		if (this.pageConfigV1.q.filters) {
			delete this.pageConfigV1.q.filters.visitOrigin;
			delete this.pageConfigV1.q.filters.primaryDoctorIdUlid;
		}
		delete this.pageConfigV2.visit_uuid;
		this.isFilterOpen = false;
		this.getDentalTreatments();
	}

	onLoadVisitTreatments(visitData: any) {
		this.isFilterOpen = false;
		this.pageConfigV2.visit_uuid = visitData.visitIdUlid;
		this.getDentalTreatments();
	}

	public onAddTreatment() {
		for (const row of this.selectedRows) {
			this.selectedEntireRows = [...new Set([...this.selectedEntireRows, ...row.treatments])];
		}
		this.dialogRef.close(this.selectedEntireRows);
	}
}
