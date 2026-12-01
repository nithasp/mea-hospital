import { Component, Input } from '@angular/core';
import { TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { StatusEnum } from '@ui/shared-resources/enum/status.enum';

@Component({
  selector: 'app-catalog-element-detail',
  templateUrl: './catalog-element-detail.component.html',
  styleUrl: './catalog-element-detail.component.scss',
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryStockBalance" }]
})
export class CatalogElementDetailComponent {
  @Input() viewModelData: any;
	public statusEnum = StatusEnum;
}
