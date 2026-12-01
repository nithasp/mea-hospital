import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { SidebarAccordionComplexComponent } from "@ui/sidebar-accordion-complex/sidebar-accordion-complex.component";

@Component({
	selector: "app-sidebar-demo",
	templateUrl: "./sidebar-demo.component.html",
	styleUrls: ["./sidebar-demo.component.scss"],
	standalone: true,
	imports: [CommonModule, SidebarAccordionComplexComponent, BlockInfoComponent]
})
export class SidebarDemoComponent {}
