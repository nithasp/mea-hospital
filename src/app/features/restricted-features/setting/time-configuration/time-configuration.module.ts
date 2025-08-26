import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";

import { TimeConfigurationRoutingModule } from "./time-configuration-routing.module";
import { TimeOutConfigurationComponent } from "./time-out-configuration.component";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { HeaderModule } from "@layout/header/header.module";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { TranslocoModule } from "@jsverse/transloco";
import { ButtonComponent } from "@ui/button/button.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { PageModule } from "@layout/page/page.module";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { GroupSelectSearchComponent } from "@ui/controls/group-select-search/group-select-search.component";
import { EntityUpdatedAtInfoComponent } from "@shared/components/wrapper/entity-updated-at-info/entity-updated-at-info.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";

@NgModule({
	declarations: [TimeOutConfigurationComponent],
	imports: [
		CommonModule,
		TranslocoModule,
		TimeConfigurationRoutingModule,
		PageLayoutsModule,
		HeaderModule,
		BreadcrumbComponent,
		ButtonComponent,
		ChipSetComponent,
		PageModule,
		BlockInfoComponent,
		CardComponent,
		InputSlideToggleComponent,
		InputTextComponent,
		GroupSelectSearchComponent,
		EntityUpdatedAtInfoComponent,
		LoaderContentComponent
	]
})
export class TimeConfigurationModule {}
