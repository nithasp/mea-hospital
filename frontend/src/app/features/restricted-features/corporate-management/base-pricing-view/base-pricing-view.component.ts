import { Component, Input, OnInit, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StandardSellingPriceViewComponent } from './standard-selling-price-view/standard-selling-price-view.component';
import { TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { PlanParameterViewComponent } from './plan-parameter-view/plan-parameter-view.component';
import { PricingReferenceItemViewComponent } from './pricing-reference-item-view/pricing-reference-item-view.component';
import { UpdateAtInfoV2Component } from '@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component';
import { CorpManagementWrapperService } from '@shared/services/local-services/wrapper/corp-management-wrapper.service';
import { CatalogPricingItemViewModel } from '@shared/models/view/catalog-pricing-view';
import { BaseComponent } from '@shared/components/base/base.component';
import { CorpPricingModuleEnum } from '@shared/enums/corp-pricing-module.enum';
import { DATETIME_DISPLAY_FORMAT } from '@shared/constants/date-time';
import {formatLocalDateTime } from '@shared/functions';
import { FormatDateTimePipe } from "../../../../shared/pipes/format-date-time.pipe";
import { IsEmptyPipe } from "../../../../shared/pipes/is-empty.pipe";

@Component({
  selector: 'app-base-pricing-view',
  standalone: true,
  imports: [CommonModule, StandardSellingPriceViewComponent, PlanParameterViewComponent, PricingReferenceItemViewComponent, UpdateAtInfoV2Component, FormatDateTimePipe, IsEmptyPipe],
  templateUrl: './base-pricing-view.component.html',
  styleUrls: ['./base-pricing-view.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corporateManagement" }],

})
export class BasePricingViewComponent extends BaseComponent implements OnInit{
  @Input() catalogRoute : string ;
  @Input() itemId: number;
  @Input() isModuleFrom: CorpPricingModuleEnum;
  public dateTimeFormat =DATETIME_DISPLAY_FORMAT;

  viewModalData: CatalogPricingItemViewModel | null;

  constructor(
		private _corporateManagementWrapperService: CorpManagementWrapperService
    
  ) {
      super()
  }

  ngOnInit(): void {
    this.getData();
  }

  ngOnChanges(changes: SimpleChanges){
    if (
			(changes["itemId"] && !changes["itemId"].firstChange)
		) {
			this.getData();
		}
  }


  getData() {
    this._corporateManagementWrapperService.getPricingById(this.itemId, this.catalogRoute).pipe(this.pickFirstOrUntil()).subscribe({
      next: res => {
        this.viewModalData = res;
      }, 
      error : err => {
        this.viewModalData = null;
      }
    })
  }
}
