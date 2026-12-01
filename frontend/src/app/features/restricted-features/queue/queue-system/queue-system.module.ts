import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
// material
import { MatTableModule } from "@angular/material/table";
import { TranslocoModule } from "@jsverse/transloco";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { CommonDateTimePipe } from "@shared/pipes/common-date-time.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { QueueSystemHttpService } from "@shared/services/local-services/http/queue-system.service";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputRadioWithImageComponent } from "@ui/controls/input-radio-with-img/input-radio-with-img.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { IconComponent } from "@ui/icon/icon.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";

import { CallSoundSettingComponent } from "../config-monitor/call-sound-setting/call-sound-setting.component";
import { ConfigMonitorComponent } from "../config-monitor/config-monitor.component";

import { QueueSystemComponent } from "./queue-system.component";
import { QueueSystemRoutingModule } from "./queue-system-routing.module";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { NurseStationWrapperService } from "@shared/services/local-services/wrapper/nurse-station-wrapper.service";
import { NurseStationHttpService } from "@shared/services/local-services/http/nurse-station-http.service";

@NgModule({
	declarations: [QueueSystemComponent, ConfigMonitorComponent, CallSoundSettingComponent],
	imports: [
		CommonModule,
		QueueSystemRoutingModule,
		TranslocoModule,
		PageLayoutsModule,
		HeaderModule,
		PageModule,
		ErrorHandlerComponent,
		CommonDatePipe,
		IsEmptyPipe,
		CommonDateTimePipe,
		ReactiveFormsModule,
		// Ui Components
		CardComponent,
		PageFiltersComponent,
		BreadcrumbComponent,
		AccordionModule,
		IconComponent,
		ButtonComponent,
		MatTableModule,
		GenericTableModule,
		BlockInfoComponent,
		InputTextComponent,
		InputRadioComponent,
		InputRadioWithImageComponent,
		SelectComponent
	],
	providers: [QueueSystemHttpService, MasterDataService, NurseStationWrapperService, NurseStationHttpService]
})
export class QueueSystemModule {}
