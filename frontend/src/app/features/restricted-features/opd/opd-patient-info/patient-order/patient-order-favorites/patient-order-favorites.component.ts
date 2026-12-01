import { AfterViewInit, Component, OnInit } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MatDialog, MatDialogRef } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import {
	DEFAULT_PAGE_SIZE,
	MODAL_HEIGHT_LG,
	MODAL_WIDTH_MD,
	TABLE_LOAD_DELAY
} from "@shared/constants/utility";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { PatientOrderFavoriteViewModel } from "@shared/models/view/patient-order-favorite.view";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { finalize, of } from "rxjs";
import { PatientOrderFavoritesCreateComponent } from "./patient-order-favorites-create/patient-order-favorites-create.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { formatChipset, isNullOrUndefined } from "@shared/functions";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";

@Component({
	selector: "app-patient-order-favorites",
	templateUrl: "./patient-order-favorites.component.html",
	styleUrls: ["./patient-order-favorites.component.scss"]
})
export class PatientOrderFavoritesComponent extends BaseComponent implements OnInit, AfterViewInit {
	public isLoading: boolean = false;
	public searchControl: FormControl<string> = new FormControl();

	public data: PatientOrderFavoriteViewModel[] = [];
	public columns: ITableColumn<PatientOrderFavoriteViewModel>[] = [];
	public totalItems: number = 0;
	public deleteLoaderStatus: boolean[] = [];

	public pageConfig: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
    search_in: "favorite_name"
	};

	constructor(
		private translocoService: TranslocoService,
		private matDialog: MatDialog,
    private patientOrderWrapperService: PatientOrderWrapperService,
		public dialogRef: MatDialogRef<PatientOrderFavoritesComponent>,
		private utilityService: UtilityService
	) {
		super();
	}

	ngOnInit() {
		this.setDefaultPageV2(this.pageConfig);
		this.loadList();

		this.searchControl.valueChanges
			.pipe(this.formControlChangePickUntil())
			.subscribe(res => {
        if(!isNullOrUndefined(res)){
				this.pageConfig.search_text = res;

        }

				this.loadList();
			});
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadList();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("favorites_name", {}, "opd"),
				valueFieldPath: ["favorite_name"],
				fieldId: "favorite_name",
				width: "20%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_name", {}, "opd"),
				valueFieldPath: ["item_names"],
				fieldId: "item_names"
			},
			{
				columnLabel: of(),
				valueFieldPath: null,
				fieldId: "action",
				width: "5rem",
				pinned: "right"
			}
		];
	}

	private loadList() {
		this.isLoading = true;

		this.patientOrderWrapperService
			.getAllPatientOrderFavorite(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					this.data = res?.content ?? [];
					this.totalItems = res?.total_elements ?? 0;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err?.error?.data)
			});
	}

	public placeFavOrder(rowData: PatientOrderFavoriteViewModel) {
		// place order logic
    this.dialogRef.close(rowData);
	}

	public createEditFavorite(favoriteId: number | null = null) {
		const favFormDialog = this.matDialog.open(PatientOrderFavoritesCreateComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_MD,
			height: MODAL_HEIGHT_LG,
			data: { favoriteId }
		});

		favFormDialog
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					if (res) this.loadList();
				}
			});
	}

	public deleteFavorite(favoriteId: number, index: number) {
		this.deleteLoaderStatus[index] = true;

		this.patientOrderWrapperService
			.deletePatientOrderFavorite(favoriteId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.deleteLoaderStatus[index] = false))
			)
			.subscribe({
				next: res => {
					this.utilityService.showSnackBar({
						message$: this.translocoService.selectTranslate("deleted_successfully", {}, "opd"),
            status: "success"
					});

					this.deleteLoaderStatus.splice(index, 1);
          this.loadList();
				},
				error: err => {
					this.deleteLoaderStatus[index] = false;
					this.utilityService.displayErrorSnackbarWithMessage(err?.error?.data);
				}
			});
	}

	public formatChipSetInput(values: string[]) {
		return formatChipset(values ?? []);
	}
}
