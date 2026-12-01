import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatListModule } from "@angular/material/list";
import { CardComponent } from "@ui/cards/card/card.component";

import { SidebarAccordionComplexComponent } from "../../ui/sidebar-accordion-complex/sidebar-accordion-complex.component";

import { DesignSystemComponent } from "./design-system.component";
import { DesignSystemRoutingModule } from "./design-system-routing.module";

@NgModule({
	declarations: [DesignSystemComponent],
	imports: [CommonModule, DesignSystemRoutingModule, MatListModule, CardComponent, SidebarAccordionComplexComponent]
})
export class DesignSystemModule {}
