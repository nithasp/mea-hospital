import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";

import { CatalogServicesMasterRoutingModule } from "./catalog-services-master-routing.module";
import { CatalogServicesMasterComponent } from "./catalog-services-master.component";
import { OrderUnitComponent } from "./order-unit/order-unit.component";
import { UnitTableFormComponent } from "../shared/unit-table-form/unit-table-form.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";
import { TranslocoModule } from "@jsverse/transloco";

@NgModule({
	providers: [ConfirmationGuard],
	declarations: [CatalogServicesMasterComponent, OrderUnitComponent],
	imports: [
		CommonModule,
		CatalogServicesMasterRoutingModule,
		UnitTableFormComponent,
		CardComponent,
		TabLinksModule,
		LoaderContentComponent,
		TranslocoModule
	]
})
export class CatalogServicesMasterModule {}
