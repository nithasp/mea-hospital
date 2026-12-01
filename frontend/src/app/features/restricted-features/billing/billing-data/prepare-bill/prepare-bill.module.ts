import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { PrepareBillComponent } from "./prepare-bill.component";
import { PrepareBillRoutingModule } from "./prepare-bill-routing.module";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { TranslocoModule } from "@jsverse/transloco";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { SelectComponent } from "@ui/controls/select/select.component";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { FormatDateTimePipe } from "@shared/pipes/format-date-time.pipe";
import { PricePipe } from "@shared/pipes/format-price.pipe";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { InputDateRangeComponent } from "@ui/controls/input-date-range/input-date-range.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { FlagComponent } from "../../../../../ui/flag/flag.component";
import { TranslateDataPipe } from "@shared/pipes/translate-data.pipe";
import { MatTooltipModule } from "@angular/material/tooltip";

@NgModule({
	imports: [
		CommonModule,
		TranslocoModule,
		PrepareBillRoutingModule,
		ErrorHandlerComponent,
		BlockInfoComponent,
		InputSlideToggleComponent,
		GenericTableModule,
		SelectComponent,
		ButtonComponent,
		IconComponent,
		AccordionModule,
		FormatDateTimePipe,
		PricePipe,
		ChipSetComponent,
    IsEmptyPipe,
    IconComponent,
    InputDateRangeComponent,
    PopoverModule,
		IconComponent,
		InputDateRangeComponent,
		FlagComponent,
		MatTooltipModule,
		TranslateDataPipe
	],
	declarations: [PrepareBillComponent]
})
export class PrepareBillModule {}
