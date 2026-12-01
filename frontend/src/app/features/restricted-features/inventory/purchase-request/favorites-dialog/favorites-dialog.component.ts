import {
	AfterViewInit,
	ChangeDetectionStrategy,
	Component,
	OnInit,
	signal,
	ViewChild,
	WritableSignal
} from "@angular/core";
import { PageEvent } from "@angular/material/paginator";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEBOUNCE_TIME, DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { debounceTime, distinctUntilChanged, finalize, merge, startWith, Subject, switchMap, tap } from "rxjs";
import { FavoritesDialogHelper } from "./favorites-dialog.helper";
import { PrFavoriteViewModel } from "@shared/models/view/pr-favorite.view";
import { FavoriteFormComponent } from "./favorite-form/favorite-form.component";
import { FormControl } from "@angular/forms";
import { PrFavoritePayload } from "@shared/models/payload/pr-favorite.payload";
import { InventoryPurchaseRequestWrapperService } from "@shared/services/local-services/wrapper/inventory-purchase-request-wrapper.service";
import { MatDialogRef } from "@angular/material/dialog";

@Component({
	selector: "app-favorites-dialog",
	templateUrl: "./favorites-dialog.component.html",
	styleUrls: ["./favorites-dialog.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryPurchaseRequest" }, FavoritesDialogHelper],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class FavoritesDialogComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild(FavoriteFormComponent) protected favoriteFormComponent: FavoriteFormComponent;

	protected columns: WritableSignal<Array<ITableColumn<PrFavoriteViewModel>>> = signal([]);
	protected searchControl = new FormControl<string | null>(null);
	protected isLoading: WritableSignal<boolean> = signal(true);
	protected totalItems: WritableSignal<number> = signal(0);
	protected favoriteList: WritableSignal<PrFavoriteViewModel[]> = signal([]);
	protected selectedItems: WritableSignal<PrFavoriteViewModel[]> = signal([]);
	protected selectedItem: WritableSignal<PrFavoriteViewModel | null> = signal(null);
	protected mode: WritableSignal<ModeEnum> = signal(ModeEnum.LIST);

	protected readonly ModeEnum = ModeEnum;

	private _triggerSearch$: Subject<void> = new Subject();
	private _pageConfig: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	constructor(
		private _utilityService: UtilityService,
		private _favoritesDialogHelper: FavoritesDialogHelper,
		private _inventoryPurchaseRequestWrapperServices: InventoryPurchaseRequestWrapperService,
		private _matDialogRef: MatDialogRef<FavoritesDialogComponent>
	) {
		super();
	}

	ngOnInit() {}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this._setTableConfig();
			this._subscribeInvoiceList();
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this._pageConfig.page_no as number) || 1;
	}

	protected pageChanged(data: PageEvent): void {
		this.setFilterPageV2(this._pageConfig, data);
		this._triggerSearch$.next();
	}

	protected createNewFavorite(): void {
		this.mode.set(ModeEnum.FORM);
	}

	protected submitFavoriteItem(): void {
		const payload: PrFavoritePayload = new PrFavoritePayload();

		this.favoriteFormComponent.submit();
	}

	protected onSelect(): void {
		this._matDialogRef.close(this.selectedItems());
	}

	protected rowSelectionChanged(data: PrFavoriteViewModel[] = []): void {
		this.selectedItems.set(data);
	}

	protected onEditItem(data: PrFavoriteViewModel): void {
		this.selectedItem.set(data);
		this.mode.set(ModeEnum.FORM);
	}

	protected backToFavoriteList(): void {
		this.selectedItem.set(null);
		this.mode.set(ModeEnum.LIST);
		this._triggerSearch$.next();
	}

	private _subscribeInvoiceList(): void {
		merge(
			this.searchControl.valueChanges.pipe(debounceTime(DEBOUNCE_TIME), distinctUntilChanged()),
			this._triggerSearch$
		)
			.pipe(
				startWith(true),
				tap(() => {
					this.isLoading.set(true);
				}),
				switchMap(() =>
					(
						this._favoritesDialogHelper.getMockData() ??
						this._inventoryPurchaseRequestWrapperServices.getFavoriteList(this._pageConfig)
					).pipe(
						this.pickFirstOrUntil(),
						finalize(() => {
							this.isLoading.set(false);
						})
					)
				),
				this.pickUntil()
			)
			.subscribe({
				next: response => {
					this.favoriteList.set(response.content ?? []);
					this.totalItems.set(response.total_elements ?? 0);
				},
				error: err => {
					this._utilityService.displayErrorSnackbarWithMessage(err.error?.data);
				}
			});
	}

	private _setTableConfig() {
		this.columns.set(this._favoritesDialogHelper.getTableColumnHeaders());
	}
}

enum ModeEnum {
	LIST = "LIST",
	FORM = "FORM"
}
