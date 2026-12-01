import { SharedModule } from "src/app/features/restricted-features/patient-relations/core/shared/shared.module";

import { CommonModule } from "@angular/common";
import { AfterViewInit, Component, Inject, OnInit } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { DEFAULT_PAGE_SIZE, MODAL_WIDTH_XS, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FilterEnum } from "@shared/enums/filter.enum";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { EditDocumentRecordComponent } from "../edit-document-record/edit-document-record.component";
import { ViewDocumentRecordComponent } from "../view-document-record/view-document-record.component";
import { DeleteDocumentRecordComponent } from "../delete-document-record/delete-document-record.component";

@Component({
	standalone: true,
	selector: "app-document-company-model",
	templateUrl: "./document-company-model.component.html",
	styleUrls: ["./document-company-model.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "payerType" }],
	imports: [
		CommonModule,
		TranslocoModule,
		InputTextComponent,
		SelectComponent,
		DialogComponent,
		InputDateComponent,
		InputTextareaComponent,
		SharedModule,
		LoaderContentComponent,
		PageFiltersComponent
	]
})
export class DocumentCompanyModelComponent extends BaseComponent implements OnInit, AfterViewInit {
	public isLoading: boolean = false;
	public filterConfigSearch: Array<IFilterConfig> = [];
	public sessionFilterData: IFilterData;
	public columns: any = [];
	public pageNumber: any;
	public totalItems: number;
	public documentListData: any = [
		{
			record_id: "38621",
			record_name: "Record Name Lorem ipsummm",
			created_at: "2023-05-08 13:02",
			uploaded_by: "Dr. Yodman Supi",
			note: "Record Name Lorem ipsummm  lorem"
		},
		{
			record_id: "38622",
			record_name: "Record Name Lorem ipsummm",
			created_at: "2023-05-08 13:02",
			uploaded_by: "Dr. Yodman Supi",
			note: "Record Name Lorem ipsummm  lorem"
		}
	];
	public pageConfig: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	constructor(
		private translocoService: TranslocoService,
		private matDialog: MatDialog,
		@Inject(MAT_DIALOG_DATA)
		public data: {}
	) {
		super();
	}

	ngOnInit(): void {
		this.setFilterConfig();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	public handleFiltersSearch(filterData: IFilterData) {
		this.pageConfig = {};
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("pin", {}, "payerType"),
				valueFieldPath: ["pin"],
				fieldId: "pin",
				width: "5%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("record_id", {}, "payerType"),
				valueFieldPath: ["record_id"],
				fieldId: "record_id",
				width: "10%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("record_name", {}, "payerType"),
				valueFieldPath: ["record_name"],
				fieldId: "record_name",
				width: "20%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("created_at", {}, "payerType"),
				valueFieldPath: ["created_at"],
				fieldId: "created_at",
				width: "12%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("uploaded_by", {}, "payerType"),
				valueFieldPath: ["uploaded_by"],
				fieldId: "uploaded_by",
				width: "13%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("note", {}, "payerType"),
				valueFieldPath: ["note"],
				fieldId: "note",
				width: "22%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "payerType"),
				valueFieldPath: ["action"],
				fieldId: "action",
				width: "18%"
			}
		];
	}

	public setFilterConfig() {
		this.filterConfigSearch = [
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
							id: "record_id",
							displayValue$: this.translocoService.selectTranslate("record_id", {}, "payerType"),
							value: "record_id"
						},
						{
							id: "record_name",
							displayValue$: this.translocoService.selectTranslate("record_name", {}, "payerType"),
							value: "record_name"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
	}

	public viewDocumentRecord() {
		const dialogRef = this.matDialog.open(ViewDocumentRecordComponent, {
			width: "800px",
			hasBackdrop: true,
			data: {}
		});

		dialogRef.afterClosed().pipe(this.pickFirstOrUntil()).subscribe(result => {});
	}

	public editDocumentRecord() {
		const dialogRef = this.matDialog.open(EditDocumentRecordComponent, {
			width: "800px",
			hasBackdrop: true,
			data: {}
		});

		dialogRef.afterClosed().pipe(this.pickFirstOrUntil()).subscribe(result => {});
	}

	public deleteDocumentRecord() {
		const dialogRef = this.matDialog.open(DeleteDocumentRecordComponent, {
			width: MODAL_WIDTH_XS,
			hasBackdrop: true,
			data: {}
		});

		dialogRef.afterClosed().pipe(this.pickFirstOrUntil()).subscribe(result => {});
	}
}
