import { AfterViewInit, Component, Input, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormControl } from "@angular/forms";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { ITab } from "@ui/tabs/tab/tab.interfaces";
import { PatientListHelper } from "../../../patient-list/patient-list.helper";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { catchError, finalize, of, startWith, Subject, switchMap, tap } from "rxjs";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { PageEvent } from "@angular/material/paginator";
import { BaseComponent } from "@shared/components/base/base.component";
import { TranslocoService } from "@jsverse/transloco";
import { IProjectSetupCheckUpListFilter } from "@shared/models/interfaces/filters/ICheckUpProjectSetupFilter";
import { CheckupProjectSetupWrapperService } from "@shared/services/local-services/wrapper/checkup-project-setup-wrapper.service";
import { ProjectSetupCheckUpListViewModel } from "@shared/models/view/checkup-project-setup.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MatDialog } from "@angular/material/dialog";
import { UploadedFilesListComponent } from "@shared/components/wrapper/bulk-upload/uploaded-files-list/uploaded-files-list.component";
import { UploadedFilesListStateService } from "@shared/components/wrapper/bulk-upload/uploaded-files-list/uploaded-files-list-state.service";
import saveAs from "file-saver";
import { SapDepartmentViewModel } from "@shared/models/view/sap-employee-view";
import { CorpMedicalPackageItemViewModel } from "@shared/models/view/corp-medical-package-item.view";

export enum ImportResultTabsEnum {
	XRayResult = 0,
	InBody = 1
}

@Component({
	selector: "app-project-details",
	templateUrl: "./project-details.component.html",
	styleUrl: "./project-details.component.scss"
})
export class ProjectDetailsComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("checkUpListLabelTemplate") private checkUpListLabelTemplate: TemplateRef<any>;
	@ViewChild("checkUpListContentTemplate") private checkUpListContentTemplate: TemplateRef<any>;
	@ViewChild("resultLabelTemplate") private resultLabelTemplate: TemplateRef<any>;
	@ViewChild("resultContentTemplate") private resultContentTemplate: TemplateRef<any>;
	@ViewChild("statisticResultLabelTemplate") private statisticResultLabelTemplate: TemplateRef<any>;
	@ViewChild("statisticResultContentTemplate") private statisticResultContentTemplate: TemplateRef<any>;
	@ViewChild("findingCellTemplate") findingCellTemplate!: TemplateRef<any>;

	@Input() projectId: number;

	public columns: ITableColumn<ProjectSetupCheckUpListViewModel>[];
	public checkUpListData: ProjectSetupCheckUpListViewModel[];
	public isLoading: boolean;
	public isTemplateLoading: boolean = false;
	public totalItems: number = 0;
	public tabs: ITab[] = [];
	public selectedTabIndex = 0;
	public selectedImportResultTabIndex = 0;
	public departmentFormControl = new FormControl<number[] | null>(null);
	public medicalPackageFormControl = new FormControl<number[] | null>(null);

	public employeeTotal: number;
	public visitTotal: number;
	public labTotal: number;
	public xRayTotal: number;

	public pageConfig: IProjectSetupCheckUpListFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	private _triggerApply$: Subject<void> = new Subject();

	constructor(
		private _patientListHelper: PatientListHelper,
		private _translocoService: TranslocoService,
		private _utilityService: UtilityService,
		private _checkupProjectSetupWrapperService: CheckupProjectSetupWrapperService,
		private _matDialog: MatDialog,
		private _uploadedFilesListStateService: UploadedFilesListStateService
	) {
		super();
	}

	ngOnInit(): void {}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setTabConfig();
			this.setTableConfig();
			this.getCheckUpList();
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	get customHeaderRowColumns() {
		return ["total", "employee_total", "visit_total", "lab_total", "x_ray_total"];
	}

	private getCheckUpList() {
		if (!this.projectId) return;

		this.pageConfig.project = Number(this.projectId);

		this._triggerApply$
			.pipe(
				this.pickUntil(),
				startWith(true),
				tap(() => {
					this.isLoading = true;
				}),
				switchMap(() =>
					this._checkupProjectSetupWrapperService.getCheckUpList(this.pageConfig).pipe(
						this.pickFirstOrUntil(),
						catchError(err => {
							if (err.error?.data) {
								this._utilityService.displayErrorSnackbarWithMessage(err.error?.data);
							} else {
								console.log(err);
							}

							return of({
								content: [],
								total_elements: 0,
								employee_total: 0,
								visit_total: 0,
								lab_total: 0,
								xray_total: 0
							});
						}),
						finalize(() => {
							this.isLoading = false;
						})
					)
				)
			)
			.subscribe({
				next: response => {
					this.checkUpListData = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
					this.employeeTotal = response.employee_total ?? 0;
					this.visitTotal = response.visit_total ?? 0;
					this.labTotal = response.lab_total ?? 0;
					this.xRayTotal = response.xray_total ?? 0;
				}
			});
	}

	protected departmentListApi = (filters: ICommonFiltersV2) => {
		filters.search_in = "department_code,department_name";

		return this._checkupProjectSetupWrapperService.getDepartmentAutocompleteOptions(filters);
	};

	protected medicalPackageListApi = (filters: ICommonFiltersV2) => {
		filters.search_in = "item_id,package_name";

		return this._patientListHelper.medicalPackageListApi(filters);
	};

	protected departmentSelectionChanges(selectedData: Array<AutoCompleteOption<SapDepartmentViewModel>>) {
		const selectedIds = selectedData.map(item => item.id);
		if (selectedIds.length > 0) {
			this.pageConfig.departments = selectedIds;
		} else {
			delete this.pageConfig.departments;
		}
	}

	protected medicalPackageSelectionChanges(selectedData: Array<AutoCompleteOption<CorpMedicalPackageItemViewModel>>) {
		const selectedIds = selectedData.map(item => item.id);
		if (selectedIds.length > 0) {
			this.pageConfig.medical_packages = selectedIds;
		} else {
			delete this.pageConfig.medical_packages;
		}
	}

	public handleApply() {
		this._triggerApply$.next();
	}

	protected pageChanged(data: PageEvent): void {
		this.setFilterPageV2(this.pageConfig, data);
		this._triggerApply$.next();
	}

	public tabChanged(event: number | string) {
		this.selectedTabIndex = +event;

		if (this.selectedTabIndex === 0 && this.projectId) {
			this.pageConfig.project = Number(this.projectId);
			this.handleApply();
		}
	}

	private _getUploadedRecords = (filters: any, fileId: number) => {
		return this._checkupProjectSetupWrapperService.getXRayUploadedRecords(filters, fileId);
	};

	private _deleteAllUploadedRecords = (moduleName: string, fileId: number, tempIds: number[]) => {
		return this._checkupProjectSetupWrapperService.deleteAllUploadedRecords(fileId);
	};

	private _deleteUploadedRecords = (moduleName: string, fileId: number, tempIds: number[]) => {
		return this._checkupProjectSetupWrapperService.deleteUploadedRecords(tempIds);
	};

	private _migrateXRayUploadedRecordsToMain = (fileId: number, tempIds: number[]) => {
		return this._checkupProjectSetupWrapperService.migrateXRayUploadedRecordsToMain(tempIds);
	};

	private _migrateInBodyUploadedRecordsToMain = (fileIds: number[]) => {
		return this._checkupProjectSetupWrapperService.migrateInBodyUploadedRecordsToMain(fileIds);
	};

	private _deleteUploadedFile = (fileId: number) => {
		return this._checkupProjectSetupWrapperService.deleteBulkUploadedFile(fileId);
	};

	private currentImportResultModule(): string {
		return this.selectedImportResultTabIndex === ImportResultTabsEnum.XRayResult
			? "CHECK_UP_X_RAY"
			: "CHECK_UP_IN_BODY";
	}

	private getRecordsForCurrentTab(): Function | null {
		return this.selectedImportResultTabIndex === ImportResultTabsEnum.InBody ? null : this._getUploadedRecords;
	}

	private initializeDialogData(): void {
		this._uploadedFilesListStateService.setDialogData({
			params: {
				module_name: this.currentImportResultModule()
			},
			bulkUploadColumns: this.getBulkUploadTableColumnHeaders(),
			isHideDownloadTemplate: true,
			isDirectUpload: this.selectedImportResultTabIndex === ImportResultTabsEnum.InBody,
			uploadFileCustomPath: "appointment/temp",
			deleteUploadedFile: this._deleteUploadedFile,
			getRecords: this.getRecordsForCurrentTab(),
			deleteUploadedRecords: this._deleteUploadedRecords,
			deleteAllUploadedRecords: this._deleteAllUploadedRecords,
			uploadRecords: this._migrateXRayUploadedRecordsToMain,
			uploadRecordsByFile: this._migrateInBodyUploadedRecordsToMain
		});
	}

	private _importResultTabChanged = (event: number | string) => {
		this.selectedImportResultTabIndex = +event;

		this.initializeDialogData();
	};

	protected openImportResultDialog(): void {
		const tabConfig = this.getImportResultTabConfig();

		this.initializeDialogData();

		this._matDialog
			.open(UploadedFilesListComponent, {
				autoFocus: false,
				width: "80%",
				height: "90%",
				maxHeight: "100vh",
				panelClass: "upload-files-list",
				data: {
					listTitle$: this._translocoService.selectTranslate("import_result", {}, "checkupProjectSetup"),
					listDescription$: this._translocoService.selectTranslate(
						"import_result_description",
						{},
						"checkupProjectSetup"
					),
					isTabView: true,
					tabsConfig: tabConfig,
					selectedTabIndex: this.selectedImportResultTabIndex,
					tabChanged: this._importResultTabChanged
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(() => {
				this._triggerApply$.next();
			});
	}

	public downloadResultTemplate() {
		this.isTemplateLoading = true;

		this._checkupProjectSetupWrapperService
			.exportXLSX(this._translocoService.getActiveLang(), this.projectId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isTemplateLoading = false))
			)
			.subscribe({
				next: response => {
					saveAs(response);
				},
				error: err => this._utilityService.displayErrorSnackbar(err)
			});
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this._translocoService.selectTranslate("department", {}, "checkupProjectSetup"),
				valueFieldPath: null,
				fieldId: "department_name",
				width: "40%",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("total", {}, "checkupProjectSetup"),
				valueFieldPath: ["employee_count"],
				fieldId: "employee_count",
				width: "15%",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("visit", {}, "checkupProjectSetup"),
				valueFieldPath: ["visit_count"],
				fieldId: "visit_count",
				width: "15%",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("lab", {}, "checkupProjectSetup"),
				valueFieldPath: ["lab_count"],
				fieldId: "lab_count",
				width: "15%",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("x_ray", {}, "checkupProjectSetup"),
				valueFieldPath: ["x_ray_count"],
				fieldId: "x_ray_count",
				width: "15%",
				show: true
			}
		];
	}

	private getBulkUploadTableColumnHeaders() {
		const xRayTableColumns = [
			{
				columnLabel: of("#"),
				valueFieldPath: null,
				fieldId: "rowIndex"
			},
			{
				columnLabel: this._translocoService.selectTranslate("patient_id", {}, "checkupProjectSetup"),
				valueFieldPath: ["patient_id"],
				fieldId: "patient_id",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("employee_id", {}, "checkupProjectSetup"),
				valueFieldPath: ["employee_id"],
				fieldId: "employee_id",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("patient_name", {}, "checkupProjectSetup"),
				valueFieldPath: ["patient_name"],
				fieldId: "patient_name",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("medical_package", {}, "checkupProjectSetup"),
				valueFieldPath: ["medical_package"],
				fieldId: "medical_package",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("indication", {}, "checkupProjectSetup"),
				valueFieldPath: ["indication"],
				fieldId: "indication",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("finding", {}, "checkupProjectSetup"),
				valueFieldPath: ["finding"],
				fieldId: "finding",
				cellTemplate: this.findingCellTemplate,
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("impression", {}, "checkupProjectSetup"),
				valueFieldPath: ["impression"],
				fieldId: "impression",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("remark", {}, "checkupProjectSetup"),
				valueFieldPath: null,
				fieldId: "remark",
				show: true
			},
			{
				columnLabel: of(""),
				valueFieldPath: null,
				fieldId: "remove",
				static: true,
				class: "align-middle !text-center"
			}
		];

		const inBodyTableColumns: any[] = [];

		return this.selectedImportResultTabIndex === ImportResultTabsEnum.XRayResult
			? xRayTableColumns
			: inBodyTableColumns;
	}

	private getImportResultTabConfig() {
		return [
			{
				id: ImportResultTabsEnum.XRayResult,
				label$: of("X-ray Result")
			},
			{
				id: ImportResultTabsEnum.InBody,
				label$: of("Inbody")
			}
		];
	}

	private setTabConfig() {
		this.tabs = [
			{
				id: 0,
				labelTemplate: this.checkUpListLabelTemplate,
				contentTemplate: this.checkUpListContentTemplate
			},
			{
				id: 1,
				labelTemplate: this.resultLabelTemplate,
				contentTemplate: this.resultContentTemplate
			},
			{
				id: 2,
				labelTemplate: this.statisticResultLabelTemplate,
				contentTemplate: this.statisticResultContentTemplate
			}
		];
	}
}
