import { CommonModule } from "@angular/common";
import { Component, Input } from "@angular/core";
import { ScrollDirective } from "@shared/directives/scroll.directive";
import { BaseUiComponent } from "@ui/shared-resources/components/base-ui.component";

@Component({
	selector: "app-table-rows",
	standalone: true,
	imports: [CommonModule, ScrollDirective],
	templateUrl: "./table-rows.component.html",
	styleUrls: ["./table-rows.component.scss"]
})
export class TableRowsComponent extends BaseUiComponent {
	@Input() tableData: any[] = [];
}
