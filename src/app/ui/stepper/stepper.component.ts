import { Subject } from "rxjs";
import { takeUntil } from "rxjs/operators";

import { CommonModule } from "@angular/common";
import { Component, Input, OnDestroy, OnInit } from "@angular/core";
import { ActivatedRoute, NavigationEnd, Router } from "@angular/router";
import { IconComponent } from "@ui/icon/icon.component";
import { IStepperStep } from "@ui/stepper/stepper.interfaces";

@Component({
	selector: "app-stepper",
	standalone: true,
	imports: [CommonModule, IconComponent],
	templateUrl: "./stepper.component.html",
	styleUrls: ["./stepper.component.scss"]
})
export class StepperComponent implements OnInit, OnDestroy {
	@Input() steps: IStepperStep[] = [];
	// TODO: need to create a single component everywhere where we are using stepper
	@Input() isSingleStepper = false;

	private unsubscribe$ = new Subject<void>();

	constructor(private router: Router, private route: ActivatedRoute) {}

	ngOnInit() {
		this.setDefaultActiveItem();
		this.handleNavigationEvents();
	}

	ngOnDestroy() {
		this.unsubscribe$.next();
		this.unsubscribe$.complete();
	}

	private handleNavigationEvents() {
		this.router.events.pipe(takeUntil(this.unsubscribe$)).subscribe({
			next: event => {
				if (event instanceof NavigationEnd) {
					this.setDefaultActiveItem();
				}
			}
		});
	}

	private setDefaultActiveItem() {
		let index = -1;
		if (this.isSingleStepper) {
			index = this.steps.findIndex(step => step.url === this.route.snapshot.firstChild?.routeConfig?.path);
		} else {
			index = this.steps.findIndex(step => step.url === this.route.snapshot.routeConfig?.path);
		}
		if (index > -1) {
			this.steps.forEach((step, i) => {
				if (i < index) {
					step.isCompleted = true;
					step.isActive = false;
				} else {
					step.isCompleted = false;
					step.isActive = index === i;
				}
			});
		}
	}
}
