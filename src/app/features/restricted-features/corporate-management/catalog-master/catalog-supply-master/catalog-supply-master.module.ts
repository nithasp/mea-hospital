import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { TranslocoModule } from "@jsverse/transloco";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TabComponent } from "@ui/tabs/tab/tab.component";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";

import { BasicInfoFormComponent } from "../shared/basic-info-form/basic-info-form.component";
import { CategoryTableFormComponent } from "../shared/category-table-form/category-table-form.component";
import { TabChangeConfirmationDialogComponent } from "../shared/tab-change-confirmation-dialog/tab-change-confirmation-dialog.component";
import { UnitTableFormComponent } from "../shared/unit-table-form/unit-table-form.component";

import { SupplyUnitComponent } from "./supply-unit/supply-unit.component";
import { CatalogSupplyMasterComponent } from "./catalog-supply-master.component";
import { CatalogSupplyMasterRoutingModule } from "./catalog-supply-master-routing.module";

@NgModule({
	providers: [ConfirmationGuard],
	declarations: [CatalogSupplyMasterComponent, SupplyUnitComponent],
	imports: [
		CommonModule,
		CatalogSupplyMasterRoutingModule,
		TranslocoModule,
		ReactiveFormsModule,
		CardComponent,
		BasicInfoFormComponent,
		LoaderContentComponent,
		TabComponent,
		GenericTableModule,
		ButtonComponent,
		IconComponent,
		BreadcrumbV2Component,
		InputTextComponent,
		InputSlideToggleComponent,
		CategoryTableFormComponent,
		TabChangeConfirmationDialogComponent,
		TabLinksModule,
		UnitTableFormComponent
	]
})
export class CatalogSupplyMasterModule {}
