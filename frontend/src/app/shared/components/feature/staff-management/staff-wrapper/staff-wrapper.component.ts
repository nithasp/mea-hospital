import { NgIf } from "@angular/common";
import { Component, OnInit } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { StepperComponent } from "@ui/stepper/stepper.component";
import { IStepperStep } from "@ui/stepper/stepper.interfaces";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";

@Component({
	selector: "app-staff-wrapper",
	templateUrl: "./staff-wrapper.component.html",
	styleUrls: ["./staff-wrapper.component.scss"],
	imports: [
		TabLinksModule,
		PageModule,
		PageLayoutsModule,
		HeaderModule,
		BreadcrumbComponent,
		TranslocoModule,
		StepperComponent,
		NgIf
	],
	standalone: true
})
export class StaffWrapperComponent extends BaseComponent implements OnInit {
	staffId: string | null = null;
	staffType: StaffTypeEnum;
	isViewMode: boolean;

	stepperSteps: IStepperStep[] = [
		{
			step: 1,
			stepLabel$: this.translocoService.selectTranslate("Basic Info", {}, "shared"),
			url: "basic-info"
		},
		{
			step: 2,
			stepLabel$: this.translocoService.selectTranslate("Identification", {}, "shared"),
			url: "identification"
		},
		{
			step: 3,
			stepLabel$: this.translocoService.selectTranslate("Qualifications", {}, "shared"),
			url: "qualification"
		},
		{
			step: 4,
			stepLabel$: this.translocoService.selectTranslate("Staff Position", {}, "shared"),
			url: "assign"
		}
	];

	constructor(private router: Router, private route: ActivatedRoute, private translocoService: TranslocoService) {
		super();
	}

	ngOnInit() {
		this.handleParams();
		this.handleRouteData();
	}

	handleParams() {
		this.staffId = this.route.snapshot.paramMap.get("staffId") || null;
	}

	handleRouteData() {
		this.staffType = this.route.snapshot.data["staffType"];
		this.isViewMode = this.route.snapshot.data["isViewMode"];
	}
}
