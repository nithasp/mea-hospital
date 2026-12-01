import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DrawerComponent } from '@ui/drawer/drawer.component';
import { AccordionModule } from '@ui/accordion/accordion.module';
import { ButtonComponent } from '@ui/button/button.component';
import { IconComponent } from '@ui/icon/icon.component';
import { HistoryLogList } from '@shared/components/feature/history-log/history-log.component';
import { GenericTableModule } from '@ui/tables/generic-table/generic-table.module';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { BlockEmptyComponent } from '@ui/blocks/block-empty/block-empty.component';
import { StandardSellingPriceViewComponent } from '../base-pricing-view/standard-selling-price-view/standard-selling-price-view.component';
import { PlanParameterViewComponent } from '../base-pricing-view/plan-parameter-view/plan-parameter-view.component';
import { PricingReferenceItemViewComponent } from '../base-pricing-view/pricing-reference-item-view/pricing-reference-item-view.component';

@Component({
  selector: 'app-pricing-history-log',
  standalone: true,
  imports: [CommonModule,DrawerComponent,AccordionModule,PlanParameterViewComponent,TranslocoModule,PricingReferenceItemViewComponent, StandardSellingPriceViewComponent, GenericTableModule, ButtonComponent,IconComponent, BlockEmptyComponent],
  templateUrl: './pricing-history-log.component.html',
  styleUrls: ['./pricing-history-log.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corporateManagement" }],
})
export class PricingHistoryLogComponent implements OnInit {

  public columns: any[] = [];
	@ViewChild("pricingHistoryLog") pricingHistoryLog: DrawerComponent;

  constructor(
    private translocoService: TranslocoService
  ){
    
  }
  ngOnInit(): void {
  }

  historyLogList: Array<HistoryLogList> = [];

  toggleDrawer(){
    this.pricingHistoryLog.toggle();
  }
}
