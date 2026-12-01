import { CommonModule } from "@angular/common";
import { Component, Input } from "@angular/core";
import { RouterLink } from "@angular/router";
import { IBreadCrumbItem } from "@ui/breadcrumb/breadcrumb.interfaces";
import { BaseUiComponent } from "@ui/shared-resources/components/base-ui.component";

@Component({
	selector: "app-breadcrumb",
	standalone: true,
	imports: [CommonModule, RouterLink],
	templateUrl: "./breadcrumb.component.html",
	styleUrls: ["./breadcrumb.component.scss"]
})
export class BreadcrumbComponent extends BaseUiComponent {
	@Input() items: IBreadCrumbItem[] = [];
}
