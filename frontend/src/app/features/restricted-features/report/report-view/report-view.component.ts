import { filter, finalize, forkJoin, map, Observable } from "rxjs";

import { AfterViewInit, ChangeDetectorRef, Component, OnInit } from "@angular/core";
import { FormControl } from "@angular/forms";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { NurseStationTypeEnum } from "@shared/enums/nurse-station-type.enum";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { IFiltersComboConfig } from "@shared/models/interfaces/computed/IFiltersCombo";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { RegistrationReportHelper, REPORT_OPTIONS } from "../shared/report-helper/registration-report.helper";
import { ReportsLanguageService } from "../shared/services/language.service";

@Component({
	selector: "app-report-view",
	templateUrl: "./report-view.component.html",
	styleUrls: ["./report-view.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "report" }]
})
export class ReportViewComponent extends BaseComponent implements OnInit, AfterViewInit {
	public selectedReportName: string;
	public reportTypeFormControl: FormControl<REPORT_OPTIONS> = new FormControl();
	public activeFilter: IFiltersComboConfig = {} as any;
	public resetBtnFilter = { value: false };
	public isLoading: boolean = false;
	public selectedReportOptions: Array<AutoCompleteOption<any>> = [];

	protected facilityResourceType: number;
	protected stationType: number;
	protected organizationId: string;
	protected isSelectCriteriaLoading: boolean;
	protected isGeneratingReport$: Observable<boolean> = this.registrationReportHelper.isGenerating$;
	protected medicalPartyType: number[];

	constructor(
		private translocoService: TranslocoService,
		private router: Router,
		private breadcrumpV2: BreadcrumbV2Helper,
		private registrationReportHelper: RegistrationReportHelper,
		private masterDataService: MasterDataService,
		private companyWrapperService: CompanyWrapperService,
		private languageService: ReportsLanguageService,
		private cdr: ChangeDetectorRef
	) {
		super();
	}

	public languageValue = [
		{ name: "english", flagIcon: "flags-en", value: "en" },
		{ name: "thai", flagIcon: "flags-th", value: "th" }
	];

	selectedLangs: any;

	onLanguageSelect(selectedLang: any) {
		this.selectedLangs = selectedLang;
		this.languageService.setSelectedLanguage(this.selectedLangs);
		this.cdr.markForCheck();
	}

	ngOnInit(): void {
		this.selectedLangs = this.languageValue[0];
		this.languageService.setSelectedLanguage(this.selectedLangs);
		this.reportTypeFormControl.valueChanges.subscribe(value => {
			this.selectedLangs = this.languageValue[0];
			this.cdr.markForCheck();
		});

		this.setSelectedReport();
		this.getSelectCriteria();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setBreadcrumbV2();
		}, TABLE_LOAD_DELAY);
	}

	public setSelectedReport(): void {
		switch (this.router.url) {
			case `/${MAIN_MENU_ROUTES.report}/${SUB_MENU_ROUTES.reportRegistration}`:
				this.selectedReportName = "registration";
				this.selectedReportOptions = [
					{
						id: REPORT_OPTIONS.ALL_REGISTERED_PATIENT_REPORT,
						value: "All Registered Patient Report",
						displayValue$: this.translocoService.selectTranslate("registered_patient_report", {}, "report"),
						data: 1
					},
					{
						id: REPORT_OPTIONS.MEDICAL_RECORD_BORROW_AND_RETURN_REPORT,
						value: "Medical Record (Borrow/Return) Report",
						displayValue$: this.translocoService.selectTranslate("medical_record_report", {}, "report"),
						data: 2
					}
				];
				break;
			case `/${MAIN_MENU_ROUTES.report}/${SUB_MENU_ROUTES.reportAppointment}`:
				this.selectedReportName = "appointment";
				this.selectedReportOptions = [
					{
						id: REPORT_OPTIONS.APPOINTMENT_REPORT,
						value: "Appointment Report",
						displayValue$: this.translocoService.selectTranslate("appointment_report", {}, "report"),
						data: 1
					},
					{
						id: REPORT_OPTIONS.APPOINTMENT_STATISTICS,
						value: "Appointment Statistics",
						displayValue$: this.translocoService.selectTranslate("appointment_statistics", {}, "report"),
						data: 2
					},
					{
						id: REPORT_OPTIONS.PRE_ORDER_REPORT,
						value: "Pre-Order Report",
						displayValue$: this.translocoService.selectTranslate("pre_order_report", {}, "report"),
						data: 2
					}
				];
				break;
			case `/${MAIN_MENU_ROUTES.report}/${SUB_MENU_ROUTES.reportOpdIpd}`:
				this.selectedReportName = "opd_ipd";
				this.selectedReportOptions = [
					{
						id: REPORT_OPTIONS.VN_REPORT,
						value: "VN Report",
						displayValue$: this.translocoService.selectTranslate("vn_report", {}, "report"),
						data: 1
					},
					{
						id: REPORT_OPTIONS.ICD_DETAILS_REPORT,
						value: "ICD Details Report",
						displayValue$: this.translocoService.selectTranslate("icd_details_report", {}, "report"),
						data: 2
					},
					{
						id: REPORT_OPTIONS.ICD_SUMMARY_REPORT,
						value: "ICD Summary Report",
						displayValue$: this.translocoService.selectTranslate("icd_summary_report", {}, "report"),
						data: 2
					},
					{
						id: REPORT_OPTIONS.ORDER_ITEM_DETAILS_REPORT,
						value: "Order Item Details Report",
						displayValue$: this.translocoService.selectTranslate("order_item_details_report", {}, "report"),
						data: 3
					},
					{
						id: REPORT_OPTIONS.ORDER_ITEM_SUMMARY_REPORT,
						value: "Order Item Summary Report",
						displayValue$: this.translocoService.selectTranslate("order_item_summary_report", {}, "report"),
						data: 4
					},
					{
						id: REPORT_OPTIONS.VISIT_STATISTICS_REPORT,
						value: "Visit Statistics Report",
						displayValue$: this.translocoService.selectTranslate("visit_statistics_report", {}, "report"),
						data: 5
					},
					{
						id: REPORT_OPTIONS.PATIENT_WAIT_TIME_REPORT,
						value: "Patient Wait Time Report",
						displayValue$: this.translocoService.selectTranslate("patient_wait_wime_report", {}, "report"),
						data: 6
					},
					{
						id: REPORT_OPTIONS.PATIENT_MANAGEMENT_REPORT,
						value: "Patient Management Report",
						displayValue$: this.translocoService.selectTranslate("patient_management_report", {}, "report"),
						data: 7
					},
					{
						id: REPORT_OPTIONS.OR_REQUEST_REPORT,
						value: "OR Request Report",
						displayValue$: this.translocoService.selectTranslate("or_request_report", {}, "report"),
						data: 8
					},
					{
						id: REPORT_OPTIONS.DOCTOR_ORDER_ITEM_TYPE_STATISTICS,
						value: "Doctor Order Item Type Statistics",
						displayValue$: this.translocoService.selectTranslate("doctor_order_item_type_statistics", {}, "report"),
						data: 9
					},
					{
						id: REPORT_OPTIONS.BILLING_STATISTICS_REPORT,
						value: "Billing Statistics Report",
						displayValue$: this.translocoService.selectTranslate("billing_statistics_report", {}, "report"),
						data: 10
					},
					{
						id: REPORT_OPTIONS.SUMMARY_OF_OPERATIONS_AND_EXPENSES_REPORT,
						value: "Summary of Operations and Expenses Report",
						displayValue$: this.translocoService.selectTranslate(
							"summary_of_operations_and_expenses_report",
							{},
							"report"
						),
						data: 11
					},
					{
						id: REPORT_OPTIONS.VN_DETAIL_REPORT,
						value: "VN Detail Report",
						displayValue$: this.translocoService.selectTranslate("vn_detail_report", {}, "report"),
						data: 12
					},
					{
						id: REPORT_OPTIONS.APPOINTMENT_DETAIL_REPORT,
						value: "Appointment Detail Report",
						displayValue$: this.translocoService.selectTranslate("appointment_detail_report", {}, "report"),
						data: 13
					},
					{
						id: REPORT_OPTIONS.OPD_CHECKUP_PACKAGE,
						value: "OPD Checkup Package",
						displayValue$: this.translocoService.selectTranslate("opd_checkup_package", {}, "report"),
						data: 14
					}
				];
				break;

			case `/${MAIN_MENU_ROUTES.report}/${SUB_MENU_ROUTES.reportADT}`:
				this.selectedReportName = "adt";
				this.selectedReportOptions = [
					{
						id: REPORT_OPTIONS.AN_REPORT,
						value: "AN Report",
						displayValue$: this.translocoService.selectTranslate("an_report", {}, "report"),
						data: 1
					},
					{
						id: REPORT_OPTIONS.BED_OCCUPANCY_REPORT,
						value: "Bed Occupancy Report",
						displayValue$: this.translocoService.selectTranslate("bed_occupancy_report", {}, "report"),
						data: 2
					},
					{
						id: REPORT_OPTIONS.ADMIT_STATISTICS_REPORT,
						value: "Admit Statistics Report",
						displayValue$: this.translocoService.selectTranslate("admit_statistics_report", {}, "report"),
						data: 3
					},
					{
						id: REPORT_OPTIONS.ADT_REPORT,
						value: "ADT Report",
						displayValue$: this.translocoService.selectTranslate("adt_report", {}, "report"),
						data: 4
					}
				];
				break;
			// case `/${MAIN_MENU_ROUTES.report}/${SUB_MENU_ROUTES.reportIPD}`:
			// 	this.selectedReportName = "ipd";
			// 	break;
		}

		this.reportTypeFormControl.setValue(this.selectedReportOptions.at(0)?.id);
		//this.selectedLangs = this.languageValue[0];
	}

	public handleComboFilters(filtersData: any) {
		this.formatComboFilterParams(filtersData);
		this.loadReports();
	}

	private formatComboFilterParams(filtersData: any) {}

	public loadReports() {
		this.isLoading = true;
	}

	public routeToDownloadedReports(): void {
		this.router.navigateByUrl(`${MAIN_MENU_ROUTES.report}/${SUB_MENU_ROUTES.reportDownloadedReports}`);
	}

	protected generateReport(option: REPORT_OPTIONS): void {
		this.registrationReportHelper.generateReport(option);
	}

	public get disableGenerateByReport() {
		return [
			REPORT_OPTIONS.PATIENT_WAIT_TIME_REPORT,
			REPORT_OPTIONS.SUMMARY_OF_OPERATIONS_AND_EXPENSES_REPORT,
			REPORT_OPTIONS.BILLING_STATISTICS_REPORT,
			REPORT_OPTIONS.OPD_CHECKUP_PACKAGE
		].includes(this.reportTypeFormControl.value);
	}

	private setBreadcrumbV2(): void {
		this.breadcrumpV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate(this.selectedReportName, {}, "report"),
			items: [
				{
					label: this.translocoService.selectTranslate("report", {}, "report"),
					url: `/${MAIN_MENU_ROUTES.report}`
				},
				{
					label: this.translocoService.selectTranslate(this.selectedReportName, {}, "report"),
					url: this.router.url
				}
			]
		});
	}

	private getSelectCriteria(): void {
		this.isSelectCriteriaLoading = true;

		forkJoin([
			this.masterDataService.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES),
			this.masterDataService.getMasterTypes(MasterDataEnum.NURSE_STATION_TYPES),
			this.companyWrapperService.getFirstCompanyDetails().pipe(
				filter(response => !!response.idUlid),
				map(response => response.idUlid)
			),
			this.masterDataService.getMasterTypes(MasterDataEnum.MEDICAL_PARTY_TYPE)
		])
			.pipe(
				map(response => {
					return {
						facilityResourceType: response[0].items.find(
							value => value.label === FacilityResourceTypesEnum.NURSE_STATION
						)?.idInt,
						stationType: response[1].items.find(value => value.label === NurseStationTypeEnum.OPD)?.idInt,
						organizationId: response[2],
						medicalPartyType: [
							response[3].items.find(value => value.label === StaffTypeEnum.DOCTOR)!.idInt,
							response[3].items.find(value => value.label === StaffTypeEnum.NURSE)!.idInt
						].filter(id => id !== undefined)
					};
				}),
				finalize(() => {
					this.isSelectCriteriaLoading = false;
				})
			)
			.subscribe(res => {
				this.facilityResourceType = res.facilityResourceType!;
				this.stationType = res.stationType!;
				this.organizationId = res.organizationId;
				this.medicalPartyType = res.medicalPartyType!;
			});
	}
}
