import { AfterViewInit, Component, OnInit } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { InventoryMasterOtherSetupStateService } from "@shared/services/local-services/state/Inventory-master-other-setup-state.service";

@Component({
	selector: "app-other-setup",
	templateUrl: "./other-setup.component.html",
	styleUrls: ["./other-setup.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryMasterOtherSetup" }]
})
export class OtherSetupComponent extends BaseComponent implements OnInit, AfterViewInit {
	public isLoading = false;
	public updatedBy: string;
	public updatedAt: string;

  public listingTabs: { tabName: string; path: string; queryParams?: { [key: string]: string } }[] = [];

	constructor(
		private otherSetupStateService: InventoryMasterOtherSetupStateService,
	) {
		super();
    this.otherSetupStateService.resetState();
	}


  ngOnInit():void {
    this.otherSetupStateService._updatedAtInfo$.pipe(this.pickUntil()).subscribe((value: { at: string; by: string }) => {
			if (value) {
			  this.updatedBy = value.by;
        this.updatedAt = value.at;
			}
		});
  }

	ngAfterViewInit() {
		setTimeout(() => {
			this.listingTabs = [
        {
					tabName: "alert_before_expire",
					path: "alert-before-expire"
				},
        {
					tabName: "fine_rate_per_day",
					path: "fine-rate-per-day"
				},
        {
					tabName: "vat_charge",
					path: "vat-charge"
				},
				{
					tabName: "unit_sku",
					path: "sku-unit"
				},
        {
					tabName: "dispensing_unit",
					path: "dispensing-unit"
				},
				{
					tabName: "category",
					path: "category"
				},
        {
					tabName: "item_status",
					path: "item-status"
				},
        {
					tabName: "company_type",
					path: "company-type"
				},
        {
					tabName: "business_category",
					path: "business-category"
				},
        {
					tabName: "company_remark",
					path: "company-remark"
				},
        {
					tabName: "stock_category",
					path: "stock-category"
				},
        {
					tabName: "purchase_type",
					path: "purchase-type"
				},
        {
					tabName: "project",
					path: "project"
				},
        {
					tabName: "po_number",
					path: "po-number"
				},
			];
		}, 750);
	}

	public triggerSave(): void {
    this.otherSetupStateService.setSaveTriggered(true);
  }


	override ngOnDestroy(): void {
    super.ngOnDestroy();

    this.otherSetupStateService.resetState();
	}
}
