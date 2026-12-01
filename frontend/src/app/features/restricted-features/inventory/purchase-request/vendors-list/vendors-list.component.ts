import { ChangeDetectorRef, Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { DEFAULT_PAGE_SIZE } from '@shared/constants/utility';
import { ICommonFiltersV2 } from '@shared/models/interfaces/base/IFiltersV2';
import { InventoryMasterInventoryItemWrapperServices } from '@shared/services/local-services/wrapper/inventory-master-inventory-item-wrapper.service';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { BaseControlComponent } from '@ui/shared-resources/components/base-control.component';
import { of, tap } from 'rxjs';

@Component({
  selector: 'app-vendors-list',
  templateUrl: './vendors-list.component.html',
  styleUrl: './vendors-list.component.scss',
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryPurchaseRequest" }]

})
export class VendorsListComponent extends BaseControlComponent {

  constructor(
    private inventoryMasterWrapperInventoryItemService: InventoryMasterInventoryItemWrapperServices,
    private cdRef: ChangeDetectorRef
  ) {
    super()
  }
  @Input() id: number;
  @Input() reloadControlValue : boolean;
  @Input() inventoryItemId : number | null;
  @Input() isEditMode : boolean;
  @Output() selectedData  = new EventEmitter<AutoCompleteOption<any>>();
  @Output() removeSelectedData = new EventEmitter<void>();
  hasPrimaryVendor : boolean = false;

  public vendorItemFilter: ICommonFiltersV2 | any = {
    page_no: 1,
    page_size: DEFAULT_PAGE_SIZE,
		is_active: 1
  }


  override ngOnChanges(changes: SimpleChanges): void {
    if (changes["inventoryItemId"] && !changes["inventoryItemId"].firstChange) {
			this.control.setValue(null);
      this.removeSelectedData.emit();
		}
  }

  public vendorItemApi = (filters: ICommonFiltersV2 | any) => {

    if(!this.inventoryItemId) {
      return of([]);
    }

    filters.sort_on = "primary_vendor_status";
    filters.sort_as = "desc";
    delete filters.selected_id;
		return this.inventoryMasterWrapperInventoryItemService.getVendorItemListAutocomplete(this.inventoryItemId, filters)
    .pipe(
      tap((response : any) => {
        this.hasPrimaryVendor = response.content.some((item : any) => item.data.primary_vendor_status === 1) || false;
        this.cdRef.detectChanges();  
      }));
	};


  public selectionChanged(data: AutoCompleteOption<any>) {
    console.log(data);
    this.selectedData.emit(data);
  }
}
