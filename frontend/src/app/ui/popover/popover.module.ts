import { A11yModule } from "@angular/cdk/a11y";
import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";

import { PopoverContentDirective } from "./directive/popover-content.directive";
import { PopoverComponent } from "./popover.component";
import { PopoverTargetDirective } from "./popover-target";
import { POPOVER_SCROLL_STRATEGY_FACTORY_PROVIDER, PopoverTriggerDirective } from "./popover-trigger";

@NgModule({
	declarations: [PopoverComponent, PopoverContentDirective, PopoverTriggerDirective, PopoverTargetDirective],
	imports: [CommonModule, A11yModule],
	exports: [PopoverTriggerDirective, PopoverComponent, PopoverTargetDirective, PopoverContentDirective],
	providers: [POPOVER_SCROLL_STRATEGY_FACTORY_PROVIDER]
})
export class PopoverModule {}
