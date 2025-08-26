import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { Router, RouterModule } from "@angular/router";
import { TranslocoModule } from "@jsverse/transloco";
import { HeaderModule } from "@layout/header/header.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { PageModule } from "@layout/page/page.module";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";

@Component({
	selector: "app-employee-layout",
	templateUrl: "./employee-layout.component.html",
	styleUrls: ["./employee-layout.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		RouterModule,
		TranslocoModule,
		PageLayoutsModule,
		BreadcrumbV2Component,
		PageModule,
		HeaderModule
	],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class EmployeeLayoutComponent {
	constructor(protected router: Router, private _matDialog: MatDialog) {}
}
