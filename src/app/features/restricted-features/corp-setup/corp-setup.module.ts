import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatMenuModule } from "@angular/material/menu";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TranslocoModule } from "@jsverse/transloco";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { HospitalClinicStateService } from "@shared/services/local-services/state/hospital-clinic-state.service";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { IconComponent } from "@ui/icon/icon.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";

import { SeedConfigurationListComponent } from "./seed-configuration/seed-configuration-list.component";
import { CorpSetupRoutingModule } from "./corp-setup-routing.module";

@NgModule({
	declarations: [SeedConfigurationListComponent],
	imports: [
		CommonModule,
		CorpSetupRoutingModule,
		BreadcrumbComponent,
		ButtonComponent,
		CardComponent,
		ChipSetComponent,
		ChipStatusComponent,
		ErrorHandlerComponent,
		GenericTableModule,
		HeaderModule,
		IconComponent,
		MatMenuModule,
		PageFiltersComponent,
		PageLayoutsModule,
		PageModule,
		TabLinksModule,
		TranslocoModule
	],
	providers: [HospitalClinicStateService]
})
export class CorpSetupModule {}
