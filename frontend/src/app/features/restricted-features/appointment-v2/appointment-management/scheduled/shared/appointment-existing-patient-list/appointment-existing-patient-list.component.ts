import { finalize, map, Observable, switchMap } from "rxjs";

import { CommonModule } from "@angular/common";
import {
	AfterViewInit,
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	Input,
	OnInit,
	TemplateRef,
	ViewChild
} from "@angular/core";
import { FormGroup, ReactiveFormsModule } from "@angular/forms";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { formatDateTime, getCurrentInstitution, getDefaultErrorHandlerConfig, isEmptyObj, removeEmptyOrNullFromObject, setNullIfEmpty, setValuetoObject } from "@shared/functions";
import { IAppointmentManagementDetailForm } from "@shared/models/forms/appointment-management-detail.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { AppointmentManagementPayload } from "@shared/models/payload/appointment-management.payload";
import { PatientViewModel } from "@shared/models/view/patient.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AppointmentManagementHttpService } from "@shared/services/local-services/http/appointment-management-http.service";
import { PatientHttpService } from "@shared/services/local-services/http/patient-http.service";
import { AppointmentManagementWrapperService } from "@shared/services/local-services/wrapper/appointment-management-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { ErrorHandlerComponent } from "../../../../../../../shared/components/wrapper/error-handler/error-handler.component";
import { PageFiltersComponent } from "../../../../../../../shared/components/wrapper/page-filters/page-filters.component";
import { PageFiltersCompactComponent } from "../../../../../../../shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { CardComponent } from "../../../../../../../ui/cards/card/card.component";
import { PatientAppointmentMainHelper } from "../../../existing-patient-appointment-info/patient-appointment-main/patient-appointment-main.helper";

@Component({
	selector: "app-appointment-existing-patient-list",
	templateUrl: "./appointment-existing-patient-list.component.html",
	styleUrls: ["./appointment-existing-patient-list.component.scss"],
	standalone: true,
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "appointmentManagement" },
		AppointmentManagementWrapperService,
		AppointmentManagementHttpService,
		PatientHttpService
	],
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [
		CommonModule,
		TranslocoModule,
		ReactiveFormsModule,
		DialogComponent,
		SelectComponent,
		ButtonComponent,
		IconComponent,
		GenericTableModule,
		PageFiltersCompactComponent,
		CardComponent,
		ErrorHandlerComponent,
		PageFiltersComponent
	]
})
export class AppointmentExistingPatientListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@Input() patientAppointmentData: FormGroup<IAppointmentManagementDetailForm>["value"];
	@Input() registrationStatusId: number;
	@Input() appointmentStatus: string;
	@Input() matDialog: any;

	@ViewChild("actionTemplate") actionTemplate: TemplateRef<any>;
	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.APPOINTMENT_PATIENT_LIST_PATIENTS);
	public isLoading: boolean;

	public columns: ITableColumn<PatientViewModel>[];
	public patientData: PatientViewModel[];
	public resetBtnFilter = { value: false };
	isFilterEmpty: boolean;
	patientList: any[];
	organizationUuid: any;
	totalItems$: Observable<number>;
	totalItems: number = 0;
	filterConfig: Array<IFilterConfig> = [];
	sessionFilterData: IFilterData;

	isDateFilterSet = false;
	listingTileEnum = ListingTileEnum;

	constructor(
		private translocoService: TranslocoService,
		private _cdr: ChangeDetectorRef,
		private router: Router,
		private patientWrapperService: PatientWrapperService,
		private utilityService: UtilityService,
		private companyWrapperService: CompanyWrapperService,
		private _router: Router,
		private _activatedRoute: ActivatedRoute,
		private _patientAppointmentMainHelper: PatientAppointmentMainHelper
	) {
		super();
	}

	pageConfig: ICommonFilters = {
		q: {
			filters: { status: true, patient_registration_status: "Registered", msoHospitalIdUlid: getCurrentInstitution() },
			searches: {},
			orSearches: {},
			pageSize: 5
		},
		page: 1
	};

	get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
	}

	ngOnInit(): void {
		this.setDefaultPage(this.pageConfig);
		this.setFilterConfig();
		this.setTableConfig();
		this.getCompanyDetails();
		this.getPatientList();
	}

	pageFilterReset($event: IFilterData) {
		this.resetBtnFilter = { value: true };
		delete this.pageConfig.q.orSearches;
		this.pageConfig.page = 1;
	}

	setFilterConfig() {
		this.filterConfig = [
			{
				name: FilterEnum.GROUP_SELECT_SEARCH1,
				type: "group_select_search",
				config: {
					inputType: "text",
					isMultiple: true,
					hasPlaceholder: true,
					showCheckbox: true,
					items: [
						{
							id: "id",
							displayValue$: this.translocoService.selectTranslate("Patient ID", {}, "registration"),
							value: "Patient ID"
						},
						{
							id: "firstName",
							displayValue$: this.translocoService.selectTranslate("First Name", {}, "registration"),
							value: "First Name"
						},
						{
							id: "middleName",
							displayValue$: this.translocoService.selectTranslate("Middle Name", {}, "registration"),
							value: "Middle Name"
						},
						{
							id: "lastName",
							displayValue$: this.translocoService.selectTranslate("Last Name", {}, "registration"),
							value: "Last Name"
						},
						{
							id: "mobile",
							displayValue$: this.translocoService.selectTranslate("Contact No.", {}, "registration"),
							value: "Contact No."
						},

						{
							id: "employeeId",
							displayValue$: this.translocoService.selectTranslate("Employee ID", {}, "registration"),
							value: "Employee ID"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

	getCompanyDetails() {
		this.companyWrapperService.getFirstCompanyDetails().pipe(this.pickFirstOrUntil()).subscribe({
			next: data => {
				if (!data?.idUlid) {
					return;
				}
				this.organizationUuid = data?.idUlid;
			}
		});
	}

	handleFilters(filterData: IFilterData) {
		if (this.isFilterEmpty) delete this.pageConfig.q.filters?.id;
		const searchText = filterData.groupSelectSearch1.searchText;
		const modifiedSearchText = setNullIfEmpty(searchText as string);
		const selectedItems = filterData.groupSelectSearch1.selectedItemIds || [];

		this.pageConfig.q.orSearches = {
			id: selectedItems.includes("id") ? modifiedSearchText : null,
			firstName: selectedItems.includes("firstName") ? modifiedSearchText : null,
			firstName_th: selectedItems.includes("firstName") ? modifiedSearchText : null,
			middleName: selectedItems.includes("middleName") ? modifiedSearchText : null,
			middleName_th: selectedItems.includes("middleName") ? modifiedSearchText : null,
			lastName: selectedItems.includes("lastName") ? modifiedSearchText : null,
			lastName_th: selectedItems.includes("lastName") ? modifiedSearchText : null,
			mobile: selectedItems.includes("mobile") ? modifiedSearchText : null,
			employeeId: selectedItems.includes("employeeId") ? modifiedSearchText : null
		};

		if (!isEmptyObj(removeEmptyOrNullFromObject(this.pageConfig.q.orSearches)) && this.pageConfig?.q?.filters?.['msoHospitalIdUlid']) {
      delete this.pageConfig.q.filters['msoHospitalIdUlid'];
    } else {
			setValuetoObject(this.pageConfig, "q.filters", { msoHospitalIdUlid: getCurrentInstitution() });
		}

		this.handlePageOnFiltersChange(this.pageConfig);
		this.getPatientList();
	}

	handleIsFilterEmpty(data: boolean) {
		this.isFilterEmpty = data;
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setTableConfig();
			this.getPatientList();
		}, TABLE_LOAD_DELAY);
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("Patient Name", {}, "appointmentManagement"),
				valueFieldPath: ["patientFullName"],
				fieldId: "patientFullName",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Patient ID", {}, "appointmentManagement"),
				valueFieldPath: ["patientId"],
				fieldId: "patientId",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Date of Birth", {}, "appointmentManagement"),
				valueFieldPath: ["dob"],
				fieldId: "dob",
				show: true,
				formatter: (rowData: any) => {
					return rowData.dob ? formatDateTime(rowData.dob, DAYJS_DATE_FORMAT) : "";
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("Citizen ID", {}, "appointmentManagement"),
				valueFieldPath: ["citizenId"],
				fieldId: "citizenId",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Contact No", {}, "appointmentManagement"),
				valueFieldPath: ["contactNumber"],
				fieldId: "contactNumbers",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "appointmentManagement"),
				valueFieldPath: null,
				fieldId: "action",
				width: "80px",
				class: "align-middle",
				pinned: "right",
				cellTemplate: this.actionTemplate,
				show: true
			}
		];
	}

	getPatientList() {
		this.isLoading = true;

		this.patientWrapperService
			.getAllPatients(this.organizationUuid, this.pageConfig)
			.pipe(
				switchMap(patientRes =>
					this.patientWrapperService.getPatientCount(this.organizationUuid, this.pageConfig).pipe(
						map(countRes => {
							return {
								patientRes,
								countRes
							};
						})
					)
				),
				finalize(() => {
					this._cdr.markForCheck();
					this.isLoading = false;
				}),
				this.pickFirstOrUntil()
			)
			.subscribe({
				next: res => {
					this.totalItems = res.countRes;
					this.patientData = res.patientRes.items;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	onReloadPage() {
		this.getPatientList();
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPage(this.pageConfig, data);
		this.getPatientList();
	}
	public sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
		this.getPatientList();
	}

	selectPatient(row: any) {
		console.log("data select", row);
		this._patientAppointmentMainHelper.setValue(
			AppointmentManagementPayload.mapFromFormModel(
				this.patientAppointmentData,
				this.registrationStatusId,
				this.appointmentStatus
			) as any
		);

		this._router.navigate([`/appointment/appointment-management/existing-patient-appointment-info/${row.idUlid}`], {
			relativeTo: this._activatedRoute,
			queryParams: {
				visitId: row.patientVisitIdUlid
			}
		});
		this.matDialog.close();
	}
}
