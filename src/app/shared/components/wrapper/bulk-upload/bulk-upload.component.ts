import { CommonModule } from "@angular/common";
import { SelectionModel } from "@angular/cdk/collections";
import {
	AfterViewInit,
	Component,
	Inject,
	OnInit,
	QueryList,
	TemplateRef,
	ViewChild,
	ViewChildren,
	ViewContainerRef
} from "@angular/core";
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";

import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { BulkImportService } from "@shared/services/local-services/wrapper/bulk-import.service";
import { ButtonComponent } from "@ui/button/button.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { FlagComponent } from "@ui/flag/flag.component";
import { IconComponent } from "@ui/icon/icon.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { Observable, Subject, finalize, switchMap, takeUntil, pipe } from "rxjs";
import { IIncomeFilter } from "@shared/models/interfaces/filters/IIncomeFilter";
import { BulkUploadHttpService } from "@shared/services/local-services/http/bulk-upload-http.service";
import { BulkUploadWrapperService } from "@shared/services/local-services/wrapper/bulk-upload-wrapper.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { removeEmptyOrNullFromObject } from "@shared/functions/utility.functions";

@Component({
	standalone: true,
	selector: "app-bulk-upload",
	templateUrl: "./bulk-upload.component.html",
	styleUrls: ["./bulk-upload.component.scss"],
	imports: [
		CommonModule,
		TranslocoModule,
		ButtonComponent,
		IconComponent,
		MatDialogModule,
		DialogComponent,
		FlagComponent,
		GenericTableModule
	],
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "shared" },
		BulkImportService,
		BulkUploadHttpService,
		BulkUploadWrapperService
	]
})
export class BulkUploadComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("rowIndexTemplate") rowIndexTemplate!: TemplateRef<any>;
	@ViewChild("rowRemoveTemplate") rowRemoveTemplate!: TemplateRef<any>;
	@ViewChild("rowRemarkTemplate") rowRemarkTemplate!: TemplateRef<any>;

	public totalItems$: Observable<number>;
	public totalItems: number = 0;
	public isTableLoading = true;
	public tableListData: any[] = [];
	public tableColumns: ITableColumn<any>[] = [];
	public selectedColRowEdit: any = {};
	public isDeleteVisible: boolean = false;
	private unSub$ = new Subject<void>();
	private fetchUnSub$ = new Subject<void>();

	public rowSelection: SelectionModel<any> = new SelectionModel<any>(true, []);
	public rowItemSelection: SelectionModel<any> = new SelectionModel<any>(true, []);

	public errorCount: number = 0;
	public totalCount: number = 0;
	public errorRows: string = "";

	public cellTemplates: any = {
		rowIndex: this.rowIndexTemplate,
		remove: this.rowRemoveTemplate,
		remark: this.rowRemarkTemplate
	};

	public pageConfig: IIncomeFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		sort_on: "status",
		sort_as: "asc"
	};

	constructor(
		private dialog: MatDialog,
		private translocoService: TranslocoService,
		private matDialogRef: MatDialogRef<BulkUploadComponent>,
		@Inject(MAT_DIALOG_DATA) public dialogInjectData: any,
		private viewContainerRef: ViewContainerRef,
		private bulkUploadWrapperService: BulkUploadWrapperService,
		private utilityService: UtilityService
	) {
		super();
	}

	ngOnInit() {
		this.setDefaultPageV2(this.pageConfig);

		this.getUploadedRecords();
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

	public rowSelectionChanged(data: any) {
		this.rowItemSelection.clear();
		this.rowItemSelection.select(...data);

		this.isDeleteVisible = data.length > 0;
	}

	private getUploadedRecords() {
		this.dialogInjectData
			.getRecords(this.pageConfig, this.dialogInjectData.file_id)
			.pipe(
				takeUntil(this.fetchUnSub$),
				finalize(() => (this.isTableLoading = false))
			)
			.subscribe((response: any) => {
				this.tableListData = response.content ?? [];
				this.totalCount = this.tableListData.length;
				let errorRecords = this.tableListData.map((row: any, index: number) => {
					return row.status === "error" ? index + 1 + (this.pageNumber - 1) * this.pageSize : null;
				});

				errorRecords = errorRecords.filter(Boolean);

				this.errorCount = errorRecords.length;

				this.errorRows = errorRecords.join(", ");

				this.totalItems = response.total_elements ?? 0;

				this.fetchUnSub$.next();
				this.fetchUnSub$.complete();
			});
	}

	public setCellTemplates(columns: ITableColumn<any>[]) {
		this.cellTemplates = columns.map((cell: any) => ({ [cell.fieldId]: cell.cellTemplate }));
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.getUploadedRecords();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.getUploadedRecords();
	}

	private setTableConfig() {
		this.tableColumns = this.dialogInjectData.bulkUploadColumns;

		this.tableColumns.forEach((each, index) => {
			if (!each.cellTemplate) {
				switch (each.fieldId) {
					case "rowIndex":
						each.cellTemplate = this.rowIndexTemplate;
						break;
					case "remark":
						each.cellTemplate = this.rowRemarkTemplate;
						break;
					case "remove":
						each.cellTemplate = this.rowRemoveTemplate;
						break;
					default:
						break;
				}
			}
		});
		this.setCellTemplates(this.tableColumns);
	}

	public getValue(row: any, column: ITableColumn<any>) {
		return row[column.fieldId];
	}

	public cellValueChanged(data: any) {
		this.tableListData[data.index][data.fieldId] = data.value;
	}

	public goBack() {
		this.matDialogRef.close();
	}

	public deleteRecords(rows: any[]) {
		const tempIds = rows.map((row: any) => row.id);
		let deleteFunction$ = this.bulkUploadWrapperService.deleteUploadedRecords(
			this.dialogInjectData.module_name,
			this.dialogInjectData.file_id,
			tempIds
		);

		if (!tempIds.length && this.dialogInjectData.deleteAllUploadedRecords) {
			deleteFunction$ = this.dialogInjectData.deleteAllUploadedRecords(
				this.dialogInjectData.module_name,
				this.dialogInjectData.file_id,
				tempIds
			);
		}
    
    if (tempIds.length && this.dialogInjectData.deleteUploadedRecords) {
      deleteFunction$ = this.dialogInjectData.deleteUploadedRecords(
        this.dialogInjectData.module_name,
        this.dialogInjectData.file_id,
        tempIds
      ); 
    }

		deleteFunction$
			.pipe(
				this.pickFirstOrUntil(),
				switchMap(() => {
					return tempIds;
				}),
				finalize(() => (this.isTableLoading = false))
			)
			.subscribe({
				next: () => {
					const successMessage = this.translocoService.translate("records_deleted_successfully", {}, "shared");
					this.utilityService.showSnackBarCloseLabel(successMessage);

					this.rowItemSelection.clear();
					this.rowSelection.clear();
					this.isDeleteVisible = false;

					this.getUploadedRecords();
				},
				error: (err: { error: { data: any } }) =>
					this.utilityService.displayErrorSnackbarWithMessage(err.error?.data ?? err)
			});
	}

	public postRecordsToMain() {
		const tempIds = this.rowItemSelection.selected.map((row: any) => row.id);

		(this.dialogInjectData.uploadRecords
			? this.dialogInjectData.uploadRecords(this.dialogInjectData.file_id, tempIds)
			: this.bulkUploadWrapperService.postToMain(this.dialogInjectData.module_name, this.dialogInjectData.file_id)
		)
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
						this.goBack();
					}
				},
				error: (err: { error: { data: any } }) =>
					this.utilityService.displayErrorSnackbarWithMessage(err.error?.data ?? err)
			});
	}

	public viewIndividualRecords(row: any) {
		this.dialogInjectData.viewModalRef.viewModalData = { ...row, is_active: 1 };
		this.dialogInjectData.viewModalRef.showEdit = false;
		this.dialogInjectData.viewModalRef.showDelete = true;
		this.dialogInjectData.viewModalRef.toggleDrawer();
		this.dialogInjectData.viewModalRef.drawerActionButtons
			.pipe(takeUntil(this.unSub$))
			.subscribe((res: { actionType: string; viewModalData: any }) => {
				if (res.actionType === "delete") {
					this.deleteRecords([res.viewModalData]);
				}
				this.unSub$.next();
				this.unSub$.complete();
			});
	}
}
