import { CommonModule } from "@angular/common";
import { Component, OnInit, ViewChild } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { numberToCurrency } from "@shared/functions";
import { formatLocalDateTime } from "@shared/functions/date.functions";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { ButtonComponent } from "@ui/button/button.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { IconComponent } from "@ui/icon/icon.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

@Component({
	selector: "app-purchase-history-log-prices",
	standalone: true,
	imports: [
		CommonModule,
		DrawerComponent,
		AccordionModule,
		TranslocoModule,
		GenericTableModule,
		ButtonComponent,
		IconComponent,
		BlockEmptyComponent,
		TextInfoComponent,
		InputRadioComponent
	],
	templateUrl: "./purchase-history-log-prices.component.html",
	styleUrl: "./purchase-history-log-prices.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryMasterInventoryItem" }]
})
export class PurchaseHistoryLogPricesComponent extends BaseComponent {
	formatLocalDateTime = formatLocalDateTime;
	numberToCurrency = numberToCurrency;

	@ViewChild("purchaseHistoryLogPrice") purchaseHistoryLogPrice: DrawerComponent;

	public historyLogList: Array<any> = [];

	constructor(private translocoService: TranslocoService, private sharedWrapperService: SharedWrapperService) {
		super();
	}

	toggleDrawer() {
		this.purchaseHistoryLogPrice.toggle();
	}
}
