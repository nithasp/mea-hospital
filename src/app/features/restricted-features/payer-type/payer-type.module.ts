import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatMenuModule } from "@angular/material/menu";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TranslocoModule } from "@jsverse/transloco";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { SelfPayHttpService } from "@shared/services/local-services/http/self-pay-http.service";
import { SelfPayWrapperService } from "@shared/services/local-services/wrapper/self-pay-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { IconComponent } from "@ui/icon/icon.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TableBaseComponent } from "@ui/tables/table-base/table-base.component";

import { InnerSideMenuComponent } from "../../../shared/components/wrapper/inner-side-menu/inner-side-menu.component";
import { PageFiltersCompactComponent } from "../../../shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { UpdateAtInfoV2Component } from "../../../shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { DrawerComponent } from "../../../ui/drawer/drawer.component";

import { CompanyManagementComponent } from "./company-management/company-management.component";
import { GovernmentManagementComponent } from "./government-management/government-management.component";
import { EditSelfPayManagementComponent } from "./self-pay-management/edit-self-pay-management/edit-self-pay-management.component";
import { SelfPayManagementComponent } from "./self-pay-management/self-pay-management.component";
import { PayerTypeRoutingModule } from "./payer-type-routing.module";

@NgModule({
	providers: [SelfPayHttpService, SelfPayWrapperService],
	declarations: [
		GovernmentManagementComponent,
		SelfPayManagementComponent,
		EditSelfPayManagementComponent,
		CompanyManagementComponent
	],
	imports: [
		CommonModule,
		PayerTypeRoutingModule,
		TranslocoModule,
		PageLayoutsModule,
		HeaderModule,
		IsEmptyPipe,
		BreadcrumbComponent,
		CardComponent,
		TableBaseComponent,
		BlockInfoComponent,
		ButtonComponent,
		IconComponent,
		PageModule,
		InputRadioComponent,
		ErrorHandlerComponent,
		PageFiltersComponent,
		IconComponent,
		ButtonComponent,
		GenericTableModule,
		ChipStatusComponent,
		ChipSetComponent,
		MatMenuModule,
		InputSlideToggleComponent,
		PopoverModule,
		DrawerComponent,
		UpdateAtInfoV2Component,
		PageFiltersCompactComponent,
		InnerSideMenuComponent
	]
})
export class PayerTypeModule {}
