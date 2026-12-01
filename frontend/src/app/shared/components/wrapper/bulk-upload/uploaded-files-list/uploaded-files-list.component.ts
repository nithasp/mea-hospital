import { finalize, Observable, Subject, takeUntil } from "rxjs";
import { saveAs } from "file-saver";
import { FILE_STATUS } from "@shared/constants/bulk-upload";
import { Status } from "@ui/shared-resources/computed-types/status.type";
import { ChipComponent } from "@ui/chips/chip/chip.component";

import { CommonModule } from "@angular/common";
import { AfterViewInit, Component, Inject, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY, XLSX_MIME_TYPE } from "@shared/constants/utility";
import { IIncomeFilter } from "@shared/models/interfaces/filters/IIncomeFilter";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { BulkUploadHttpService } from "@shared/services/local-services/http/bulk-upload-http.service";
import { BulkUploadWrapperService } from "@shared/services/local-services/wrapper/bulk-upload-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { FlagComponent } from "@ui/flag/flag.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";

import { FileUploadComponent } from "../../file-upload/file-upload.component";
import { BulkUploadComponent } from "../bulk-upload.component";
import { TabComponent } from "../../../../../ui/tabs/tab/tab.component";
import { UploadedFilesListStateService } from "./uploaded-files-list-state.service";

@Component({
	selector: "app-uploaded-files-list",
	standalone: true,
	templateUrl: "./uploaded-files-list.component.html",
	styleUrls: ["./uploaded-files-list.component.scss"],
	imports: [
		CommonModule,
		TranslocoModule,
		ModalComponent,
		DialogComponent,
		ButtonComponent,
		IconComponent,
		FileUploadComponent,
		LoaderContentComponent,
		FlagComponent,
		ChipComponent,
		MatDialogModule,
		IsEmptyPipe,
		GenericTableModule,
		TabComponent
	],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }, BulkUploadHttpService, BulkUploadWrapperService]
})
export class UploadedFilesListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("rowIndexTemplate") rowIndexTemplate!: TemplateRef<any>;
	@ViewChild("actionTemplate") actionTemplate!: TemplateRef<any>;
	@ViewChild("createdDateTemplate") createdDateTemplate!: TemplateRef<any>;
	@ViewChild("updatedDateTemplate") updatedDateTemplate!: TemplateRef<any>;
	@ViewChild("statusTemplate") statusTemplate!: TemplateRef<any>;

	private unSub$ = new Subject<void>();
	public totalItems$: Observable<number>;
	public totalItems: number = 0;
	public isTableLoading = true;
	public tableListData: any[] = [];
	public tableColumns: any[] = [];
	public isReset = false;
	public uploadedFile: any = null;
	public isUploading: boolean = false;
	public fileStatus: any = FILE_STATUS;
	public cellTemplates: any = {
		rowIndex: this.rowIndexTemplate,
		action: this.actionTemplate,
		created_at: this.createdDateTemplate,
		updated_at: this.updatedDateTemplate,
		status: this.statusTemplate
	};

	public pageConfig: IIncomeFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		sort_on: "id",
		sort_as: "desc"
	};

	constructor(
		private matDialog: MatDialog,
		private translocoService: TranslocoService,
		private matDialogRef: MatDialogRef<UploadedFilesListComponent>,
		@Inject(MAT_DIALOG_DATA) public dialogInjectData: any,
		private bulkUploadWrapperService: BulkUploadWrapperService,
		private utilityService: UtilityService,
		private bulkUploadHttpService: BulkUploadHttpService,
		private uploadedFilesListStateService: UploadedFilesListStateService
	) {
		super();
	}

	ngOnInit() {
		this.setDefaultPageV2(this.pageConfig);
		this.fetchUploadedFiles();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	get pageSize(): number {
		return (this.pageConfig.page_size as number) || DEFAULT_PAGE_SIZE;
	}

	get isTabView(): boolean {
		return !!this.dialogInjectData.isTabView;
	}

	get dialogDataFromState(): any {
		return this.uploadedFilesListStateService.dialogData;
	}

	get isDirectUploadRecords(): boolean {
		const isDirectUpload = this.getDialogDataProperty<boolean>("isDirectUpload");
		return !!isDirectUpload;
	}

	get isShowDownloadTemplate(): boolean {
		const isHideDownloadTemplate = this.getDialogDataProperty<boolean>("isHideDownloadTemplate");
		return isHideDownloadTemplate == null ? true : !isHideDownloadTemplate;
	}

	get isShowDeleteAction(): boolean {
		return !!this.getDialogDataProperty<Function>("deleteUploadedFile");
	}

	get isShowViewAction(): boolean {
		return !!this.getDialogDataProperty<Function>("getRecords");
	}

  get customBulkUploadAPIEndpoint(): string {
    return this.dialogInjectData.customBulkUploadAPIEndpoint;
	}
  get customDownloadTemplateAPIEnpoint(): string {
    return this.dialogInjectData.customDownloadTemplateAPIEnpoint;
	}  
  get customGetUploadedFilesAPIEnpoint(): string {
    return this.dialogInjectData.customGetUploadedFilesAPIEnpoint;
	}

  get customPostUploadedFilesAPIEnpoint(): string {
    return this.dialogInjectData.customPostUploadedFilesAPIEnpoint;
	}

	private getDialogDataProperty<T>(property: string): T | undefined {
		const source = this.isTabView ? this.dialogDataFromState : this.dialogInjectData;
		return source ? source[property] : undefined;
	}

	public onClose() {
		this.matDialogRef.close();
	}

	public tabChanged(event: number | string) {
		if (!this.isTabView) return;

		this.dialogInjectData.tabChanged(event);
		this.fetchUploadedFiles();
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.fetchUploadedFiles();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.fetchUploadedFiles();
	}

	public fileAdded(data: any) {
		this.uploadedFile = data.file;
		this.uploadFile();
	}

	public fileRemoved() {
		this.uploadedFile = null;
		this.isReset = !this.isReset;
	}

	public downloadFile() {
		if(this.customDownloadTemplateAPIEnpoint && this.customDownloadTemplateAPIEnpoint.length > 0){
      this.getDownloadfileCustomized();
     }else{
       this.getDownloadfile();
     }
	}
  public getDownloadfile(){
    const moduleName = (this.getDialogDataProperty("params") as { module_name: string })?.module_name;
		this.bulkUploadHttpService
			.getDocuments(XLSX_MIME_TYPE, moduleName)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					saveAs(response, `${moduleName}_template.xlsx`);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
  }

  public getDownloadfileCustomized(){
    const moduleName = (this.getDialogDataProperty("params") as { module_name: string })?.module_name;
		this.bulkUploadHttpService
			.getDocumentsCustomized(XLSX_MIME_TYPE,this.customDownloadTemplateAPIEnpoint)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					saveAs(response, `${moduleName}_template.xlsx`);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
  }

  private uploadFile() {
    this.isTableLoading = true;
    if(this.customPostUploadedFilesAPIEnpoint && this.customPostUploadedFilesAPIEnpoint.length > 0){
      this.postUploadFileCustomized();
     }else{
       this.postUploadFile();
     }
  }

	private postUploadFile() {	

		const formData = new FormData();
		formData.append("file", this.uploadedFile);

		const requestParams = this.getDialogDataProperty("params");
		const uploadFilePath = this.getDialogDataProperty<string>("uploadFileCustomPath");

		this.bulkUploadWrapperService
			.uploadFile(formData, requestParams, uploadFilePath)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isTableLoading = false))
			)
			.subscribe({
				next: (response: any) => {
					if (response.status.code != "1000") {
						this.utilityService.displayErrorSnackbarWithMessage(response.data);
					} else {
						this.fetchUploadedFiles();
					}
					this.fileRemoved();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

  private postUploadFileCustomized() {	

		const formData = new FormData();
		formData.append("file", this.uploadedFile);
		const requestParams = this.getDialogDataProperty("params");    
		this.bulkUploadWrapperService
			.uploadFileCustomize(this.customPostUploadedFilesAPIEnpoint, formData, requestParams)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isTableLoading = false))
			)
			.subscribe({
				next: (response: any) => {
					if (response.status.code != "1000") {
						this.utilityService.displayErrorSnackbarWithMessage(response?.data);
					} else {
						this.fetchUploadedFiles();
					}
					this.fileRemoved();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err?.error?.data)
			});
	}

	public viewUploadedRecords(file_id: number) {
		const tableColumns = this.getDialogDataProperty("bulkUploadColumns");
		const moduleName = (this.getDialogDataProperty("params") as { module_name: string })?.module_name;
		const getRecordsFn = this.getDialogDataProperty("getRecords");
		const viewModalRef = this.getDialogDataProperty("viewModalRef");
		const deleteAllUploadedRecordsFn = this.getDialogDataProperty("deleteAllUploadedRecords");
		const deleteUploadedRecordsFn = this.getDialogDataProperty("deleteUploadedRecords");
		const uploadRecordsFn = this.getDialogDataProperty("uploadRecords");

		let matDialogRef = this.matDialog.open(BulkUploadComponent, {
			width: "80%",
			height: "90%",
			maxHeight: "100vh",
			autoFocus: false,
			panelClass: "bulk-upload-panel",
			data: {
				bulkUploadColumns: tableColumns,
				getRecords: getRecordsFn,
				module_name: moduleName,
				viewModalRef: viewModalRef,
				file_id: file_id,
				deleteAllUploadedRecords: deleteAllUploadedRecordsFn,
				deleteUploadedRecords: deleteUploadedRecordsFn,
				uploadRecords: uploadRecordsFn
			}
		});

		matDialogRef
			.afterClosed()
			.pipe(takeUntil(this.unSub$))
			.subscribe(() => {
				this.fetchUploadedFiles();
				this.unSub$.next();
				this.unSub$.complete();
			});
	}

	public deleteUploadedFile(file_id: number) {
		if (!file_id) {
			return;
		}

		const deleteUploadedFileFn = this.getDialogDataProperty<Function>("deleteUploadedFile");

		if (!deleteUploadedFileFn) {
			return;
		}

		this.isTableLoading = true;

		deleteUploadedFileFn(file_id)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isTableLoading = false))
			)
			.subscribe({
				next: (response: any) => {
					const successMessage = this.translocoService.translate("file_deleted_successfully", {}, "shared");
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.fetchUploadedFiles();
				},
				error: (err: { error: { data: any } }) =>
					this.utilityService.displayErrorSnackbarWithMessage(err.error?.data ?? err)
			});
	}

	private setTableConfig() {
		this.tableColumns = [
			{
				columnLabel: this.translocoService.selectTranslate("file_no", {}, "shared"),
				valueFieldPath: null,
				fieldId: "rowIndex",
				width: "7%",
				cellTemplate: this.rowIndexTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("file_name", {}, "shared"),
				valueFieldPath: ["file_name"],
				fieldId: "file_name",
				width: "25%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Status", {}, "shared"),
				valueFieldPath: ["status"],
				fieldId: "status",
				cellTemplate: this.statusTemplate,
				class: "capitalize"
			},
			{
				columnLabel: this.translocoService.selectTranslate("uploaded_by", {}, "shared"),
				valueFieldPath: ["created_by_name"],
				fieldId: "created_by_name"
			},
			{
				columnLabel: this.translocoService.selectTranslate("uploaded_at", {}, "shared"),
				valueFieldPath: ["created_at"],
				fieldId: "created_at",
				cellTemplate: this.createdDateTemplate,
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("last_updated", {}, "shared"),
				valueFieldPath: ["updated_at"],
				fieldId: "updated_at",
				cellTemplate: this.updatedDateTemplate,
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("view_records", {}, "shared"),
				valueFieldPath: null,
				cellTemplate: this.actionTemplate,
				fieldId: "action",
				width: "15%",
				class: "align-center"
			}
		];

		this.isTableLoading = false;
	}

	public getVariant(status: string): Status {
		let statusColor: Status = "neutral";

		for (const key in this.fileStatus) {
			const curStatus = this.fileStatus[key];

			if (curStatus.label == status) {
				statusColor = curStatus.status;
				break;
			}
		}
		return statusColor;
	}

	public fetchUploadedFiles() {
		this.isTableLoading = true;
    if(this.customGetUploadedFilesAPIEnpoint && this.customGetUploadedFilesAPIEnpoint.length > 0){
     this.getUploadedFilesCustomized();
    }else{
		  this.getUploadedFiles();
    }
	}

  public getUploadedFilesCustomized(){
    const moduleName = (this.getDialogDataProperty("params") as { module_name: string })?.module_name;
    this.bulkUploadWrapperService
    .getUploadedFilesCustomized({ ...this.pageConfig, module_name: moduleName }, this.customGetUploadedFilesAPIEnpoint)
    .pipe(
      this.pickFirstOrUntil(),
      finalize(() => (this.isTableLoading = false))
    )
    .subscribe({
      next: response => {
        this.tableListData = response.content ?? [];
        this.totalItems = response.total_elements ?? 0;
      },
      error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
    });
  }

  public getUploadedFiles(){
    const moduleName = (this.getDialogDataProperty("params") as { module_name: string })?.module_name;
    this.bulkUploadWrapperService
    .getUploadedFiles({ ...this.pageConfig, module_name: moduleName })
    .pipe(
      this.pickFirstOrUntil(),
      finalize(() => (this.isTableLoading = false))
    )
    .subscribe({
      next: response => {
        this.tableListData = response.content ?? [];
        this.totalItems = response.total_elements ?? 0;
      },
      error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
    });
  }

	public uploadRecordsByFile() {
		const fileIds = this.tableListData
			.filter((row: any) => row.status === this.fileStatus["READY_FOR_REVIEW"].label)
			.map((row: any) => row.id);

		if (fileIds.length === 0) {
			const errorMessage = this.translocoService.translate("no_files_ready_for_review", {}, "shared");

			this.utilityService.displayErrorSnackbarWithMessage(errorMessage);
			return;
		}

		const uploadRecordsByFileFn = this.getDialogDataProperty<Function>("uploadRecordsByFile");

		if (!uploadRecordsByFileFn) {
			return;
		}

		this.isTableLoading = true;

		uploadRecordsByFileFn(fileIds)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isTableLoading = false))
			)
			.subscribe({
				next: (response: any) => {
					if (response.status.code != "1000") {
						this.utilityService.displayErrorSnackbarWithMessage(response.data);
					} else {
						const successMessage = this.translocoService.translate("posted_successfully", {}, "shared");
						this.utilityService.showSnackBarCloseLabel(successMessage);
						this.onClose();
					}
				},
				error: (err: { error: { data: any } }) =>
					this.utilityService.displayErrorSnackbarWithMessage(err.error?.data ?? err)
			});
	}
}
