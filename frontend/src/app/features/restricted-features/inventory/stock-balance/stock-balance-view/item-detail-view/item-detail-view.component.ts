import { Component, Input } from '@angular/core';
import { TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { InventoryStockBalanceViewModel } from '@shared/models/view/inventory-stock-balance.view';
import { StatusEnum } from '@ui/shared-resources/enum/status.enum';

@Component({
  selector: 'app-item-detail-view',
  templateUrl: './item-detail-view.component.html',
  styleUrl: './item-detail-view.component.scss',
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryStockBalance" }]
})
export class ItemDetailViewComponent {
  @Input() viewModelData : InventoryStockBalanceViewModel;
	public statusEnum = StatusEnum;
}
