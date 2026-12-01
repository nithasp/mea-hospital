import { Component, ElementRef, Input, TemplateRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoService, TranslocoModule } from '@jsverse/transloco';
import { GenericTableModule } from "../../../../../ui/tables/generic-table/generic-table.module";
import { TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { InputCheckboxComponent } from '@ui/controls/input-checkbox/input-checkbox.component';
import { ButtonComponent } from '@ui/button/button.component';
import { IconComponent } from '@ui/icon/icon.component';
import { PopoverModule } from '@ui/popover/popover.module';
import { CatalogPricingPlanParameterViewModel } from '@shared/models/view/catalog-pricing-view';

@Component({
  selector: 'app-plan-parameter-view',
  standalone: true,
  imports: [CommonModule, TranslocoModule, GenericTableModule,InputCheckboxComponent,ButtonComponent, IconComponent,PopoverModule],
  templateUrl: './plan-parameter-view.component.html',
  styleUrls: ['./plan-parameter-view.component.scss']
})
export class PlanParameterViewComponent {
	@ViewChild("opdDiscountTemplate") private _opdDiscountTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("ipdDiscountTemplate") private _ipdDiscountTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("opdCoverTemplate") private _opdCoverTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("ipdCoverTemplate") private _ipdCoverTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("opdOrderNameTemplate") private _opdOrderNameTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("ipdOrderNameTemplate") private _ipdOrderNameTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("opdReimbTemplate") private _opdReimbTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("ipdReimbTemplate") private _ipdReimbTemplate: TemplateRef<ElementRef<HTMLElement>>;
  
  @Input() viewModelData : CatalogPricingPlanParameterViewModel[] | undefined;
  constructor(
    private translocoService: TranslocoService
  ){}

  public columns : any[] = [];
  public isPopoverOpen = false;



  ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

  public setTableConfig(){
    this.columns = [
      {
        columnLabel: this.translocoService.selectTranslate("company_name", {}, "corporateManagement"),
				valueFieldPath: ["company_name"],
				fieldId: "company_name",
      },
      {
        columnLabel: this.translocoService.selectTranslate("plan_name", {}, "corporateManagement"),
				valueFieldPath: ["plan_name"],
				fieldId: "plan_name",
      },
      {
        columnLabel: this.translocoService.selectTranslate("opd_price", {}, "corporateManagement"),
				valueFieldPath: ["opd_price"],
				fieldId: "opd_price",
      },
      {
        columnLabel: this.translocoService.selectTranslate("dc_persentage", {}, "corporateManagement"),
				valueFieldPath: null,
				fieldId: "opd_discount",
        cellTemplate: this._opdDiscountTemplate
      },
      {
        columnLabel: this.translocoService.selectTranslate("cover", {}, "corporateManagement"),
				valueFieldPath: null,
				fieldId: "opd_cover",
        cellTemplate: this._opdCoverTemplate
      },
      {
        columnLabel: this.translocoService.selectTranslate("reimb_baht", {}, "corporateManagement"),
				valueFieldPath: null,
				fieldId: "opd_reimb",
        cellTemplate: this._opdReimbTemplate
      },
      {
        columnLabel: this.translocoService.selectTranslate("order_name", {}, "corporateManagement"),
				valueFieldPath: null,
				fieldId: "opd_reimbname",
        cellTemplate: this._opdOrderNameTemplate
      },
      {
        columnLabel: this.translocoService.selectTranslate("ipd_price", {}, "corporateManagement"),
				valueFieldPath: ["ipd_price"],
				fieldId: "ipd_price",
      },
      {
        columnLabel: this.translocoService.selectTranslate("dc_persentage", {}, "corporateManagement"),
				valueFieldPath: null,
				fieldId: "ipd_discount",
        cellTemplate: this._ipdDiscountTemplate
      },
      {
        columnLabel: this.translocoService.selectTranslate("cover", {}, "corporateManagement"),
				valueFieldPath: null,
				fieldId: "ipd_cover",
        cellTemplate: this._ipdCoverTemplate
      },
      {
        columnLabel: this.translocoService.selectTranslate("reimb_baht", {}, "corporateManagement"),
				valueFieldPath: null,
				fieldId: "ipd_reimb",
        cellTemplate: this._ipdReimbTemplate
      },
      {
        columnLabel: this.translocoService.selectTranslate("order_name", {}, "corporateManagement"),
				valueFieldPath: null,
				fieldId: "ipd_reimbname",
        cellTemplate: this._ipdOrderNameTemplate
      },
    ]
  }

  viewNote(){
    this.isPopoverOpen = true;
  }

  closePopover(){
    this.isPopoverOpen = false;
  }

}
