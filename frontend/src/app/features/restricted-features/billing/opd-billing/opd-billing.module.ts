import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";

import { OpdBillingRoutingModule } from "./opd-billing-routing.module";
import { OpdBillingLayoutComponent } from "./opd-billing-layout/opd-billing-layout.component";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { HeaderModule } from "@layout/header/header.module";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { TranslocoModule } from "@jsverse/transloco";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { PageFiltersCompactComponent } from "@shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { PatientListComponent } from "./patient-list/patient-list.component";
import { ButtonComponent } from "@ui/button/button.component";
import { InputDateRangeComponent } from "@ui/controls/input-date-range/input-date-range.component";
import { IconComponent } from "@ui/icon/icon.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { FiltersComboComponent } from "@shared/components/wrapper/filters-combo/filters-combo.component";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { OpdBillingWrapperService } from "@shared/services/local-services/wrapper/opd-billing-wrapper.service";
import { OpdBillingHttpService } from "@shared/services/local-services/http/opd-billing-http.service";
import { BillingDataWrapperService } from "@shared/services/local-services/wrapper/billing-data-wrapper.service";

@NgModule({
	declarations: [OpdBillingLayoutComponent, PatientListComponent],
	imports: [
		CommonModule,
		OpdBillingRoutingModule,
		BreadcrumbV2Component,
		PageModule,
		PageLayoutsModule,
		GenericTableModule,
		HeaderModule,
		TabLinksModule,
		TranslocoModule,
		ErrorHandlerComponent,
		ButtonComponent,
		IconComponent,
		ChipSetComponent,
		AvatarComponent,
		PageFiltersCompactComponent,
		FiltersComboComponent,
		InputDateRangeComponent,
		CardComponent,
		CardInnerComponent
	],
	providers: [
		{
			provide: BillingDataWrapperService,
			useClass: OpdBillingWrapperService
		},
		OpdBillingHttpService
	]
})
export class OpdBillingModule {}
