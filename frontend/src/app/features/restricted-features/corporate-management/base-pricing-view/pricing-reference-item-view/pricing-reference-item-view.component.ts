import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { CatalogPricingItemViewModel } from '@shared/models/view/catalog-pricing-view';

@Component({
  selector: 'app-pricing-reference-item-view',
  standalone: true,
  imports: [CommonModule, TranslocoModule],
  templateUrl: './pricing-reference-item-view.component.html',
  styleUrls: ['./pricing-reference-item-view.component.scss']
})
export class PricingReferenceItemViewComponent {
  @Input() viewModelData: CatalogPricingItemViewModel | null;
  
  constructor(
    private translocoService: TranslocoService
  ){

  }
}
