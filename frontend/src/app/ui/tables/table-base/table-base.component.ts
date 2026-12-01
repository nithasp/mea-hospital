import { CommonModule } from "@angular/common";
import { Component, ElementRef, Input, ViewChild } from "@angular/core";
import { ScrollDirective } from "@shared/directives/scroll.directive";
import { BaseUiComponent } from "@ui/shared-resources/components/base-ui.component";

@Component({
	selector: "app-table-base",
	standalone: true,
	imports: [CommonModule, ScrollDirective],
	templateUrl: "./table-base.component.html",
	styleUrls: ["./table-base.component.scss"]
})
export class TableBaseComponent extends BaseUiComponent {
	@ViewChild("tableBase") tableBase: ElementRef;
	@ViewChild(ScrollDirective) scrollLoadDir: ScrollDirective;
	@Input() columns: string[] = [];
	@Input() isBorder: boolean = false;
  @Input() tableHeaderClass: string = '';

	@Input() scrollEnum: string;
}
