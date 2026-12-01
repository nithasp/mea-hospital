import {
	AfterViewInit,
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Input,
	OnInit,
	Output,
	signal,
	WritableSignal
} from "@angular/core";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { FavoritesDialogHelper } from "../favorites-dialog.helper";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { PrFavoriteViewModel } from "@shared/models/view/pr-favorite.view";
import {
	IPrFavoriteForm,
	IPrFavoriteItemForm,
	PrFavoriteForm,
	PrFavoriteItemForm
} from "@shared/models/forms/pr-favorite.form";
import { FormGroup } from "@angular/forms";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { InventoryMasterInventoryItemWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-inventory-item-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { IInventoryMasterInventoryItem } from "@shared/models/interfaces/http/IInventoryMasterInventoryItem";
import { finalize } from "rxjs";

@Component({
	selector: "app-favorite-form",
	templateUrl: "./favorite-form.component.html",
	styleUrls: ["./favorite-form.component.scss"],
	host: {
		class: "flex flex-col gap-4 w-full h-[56vh]"
	},
	providers: [FavoritesDialogHelper],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class FavoriteFormComponent extends BaseComponent implements OnInit, AfterViewInit {
	@Input() favoriteItem: PrFavoriteViewModel | null = null;
	@Output() formAdded: EventEmitter<FormGroup<IPrFavoriteForm>["value"]> = new EventEmitter();

	protected isLoading: WritableSignal<boolean> = signal(false);
	protected prFavoriteForm: FormGroup<IPrFavoriteForm> = new FormGroup(new PrFavoriteForm());
	protected columns: WritableSignal<Array<ITableColumn<FormGroup<IPrFavoriteItemForm>>>> = signal([]);
	protected inventoryItemInfoFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1,
		sort_as: "desc",
		sort_on: "updated_at",
		search_in: "item_id,item_name"
	};
	protected itemInfoApi = (filters: ICommonFiltersV2 | any) => {
		return this._inventoryMasterWrapperInventoryItemService.getInventoryItemListAutocomplete(filters).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};

	constructor(
		private _utilityService: UtilityService,
		private _favoritesDialogHelper: FavoritesDialogHelper,
		private _inventoryMasterWrapperInventoryItemService: InventoryMasterInventoryItemWrapperServices,
		private _cdr: ChangeDetectorRef
	) {
		super();
	}

	ngOnInit() {
		if (this.favoriteItem) {
			this.prFavoriteForm = new FormGroup(PrFavoriteForm.mapFromViewModel(this.favoriteItem));
		}
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this._setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	public submit(): void {
		if (this.prFavoriteForm.invalid) {
			this.prFavoriteForm.markAllAsTouched();
			this._utilityService.scrollToError();

			return;
		}

		this.formAdded.emit(this.prFavoriteForm.value);
	}

	protected deleteItem(index: number): void {
		this.isLoading.set(true);
		this.prFavoriteForm.controls.items.removeAt(index);
		setTimeout(() => {
			this.isLoading.set(false);
		});
	}

	protected addNewItem(): void {
		this.isLoading.set(true);
		this.prFavoriteForm.controls.items.push(new FormGroup(new PrFavoriteItemForm()));
		setTimeout(() => {
			this.isLoading.set(false);
		});
	}

	protected inventoryItemChanges(index: number, data?: AutoCompleteOption<IInventoryMasterInventoryItem>): void {
		this.prFavoriteForm.controls.items.at(index).controls.metaData.setValue(data?.data ?? null);
	}

	private _setTableConfig() {
		this.columns.set(this._favoritesDialogHelper.getTableFormColumnHeaders());
	}
}
