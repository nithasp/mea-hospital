import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BlockInfoComponent } from '@ui/blocks/block-info/block-info.component';
import { InputTextComponent } from '@ui/controls/input-text/input-text.component';
import { CardComponent } from '@ui/cards/card/card.component';
import { IsEmptyPipe } from "../../../../../shared/pipes/is-empty.pipe";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { ChipStatusComponent } from '@ui/chips/chip-status/chip-status.component';
import { StatusEnum } from '@ui/shared-resources/enum/status.enum';
import { CatalogPricingItemViewModel } from '@shared/models/view/catalog-pricing-view';


@Component({
  selector: 'app-standard-selling-price-view',
  standalone: true,
  imports: [CommonModule, BlockInfoComponent, InputTextComponent, CardComponent, IsEmptyPipe,TranslocoModule,ChipStatusComponent],
  templateUrl: './standard-selling-price-view.component.html',
  styleUrls: ['./standard-selling-price-view.component.scss'],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corporateManagement" }],
})
export class StandardSellingPriceViewComponent {
  
  @Input() viewModelData: CatalogPricingItemViewModel | null;

  statusEnum = StatusEnum;
  constructor(
		private translocoService: TranslocoService,
  ){

  }
}
