import { Component, OnInit } from "@angular/core";
import { NavigationEnd, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { IOperationReviewCount } from "@shared/models/interfaces/http/IOperationReviewCount";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { ORPatientListWrapperService } from "@shared/services/local-services/wrapper/or-patient-list-wrapper.service";
import { C } from '@angular/cdk/keycodes';
import { filter, Subscription } from "rxjs";

@Component({
	selector: "app-patient-list-layout",
	templateUrl: "./patient-list-layout.component.html",
	styleUrls: ["./patient-list-layout.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "operation" }]
})
export class PatientListLayoutComponent implements OnInit {
	public listingTabList: Array<{ tabName: string; icon: string; path: string; count?: number }> = [
		{
			tabName: "request",
			icon: "stop-watch",
			path: "/operation/operation/patient-list/request"
		},
		{
			tabName: "scheduled",
			icon: "appointment",
			path: "/operation/operation/patient-list/scheduled"
		},
		{
			tabName: "completed",
			icon: "check-light",
			path: "/operation/operation/patient-list/completed"
		}
	];

	public toggleListUrl = [
		"/operation/operation/patient-list/request",
		"/operation/operation/patient-list/scheduled",
		"/operation/operation/patient-list/completed"
	];

	public reviewCount: IOperationReviewCount;
  private tabCountsSubscription: Subscription;
  private routerSubscription: Subscription;
  public isLoading: boolean = false;

	constructor(
		private translocoService: TranslocoService,
		public router: Router,
		private orPatientListWrapperService: ORPatientListWrapperService,
		private utilityService: UtilityService
	) {}
 
  loadTabCounts() {
    this.tabCountsSubscription?.unsubscribe();
    this.isLoading = true;
    this.tabCountsSubscription = this.orPatientListWrapperService.getReviewCount().subscribe({
			next: res => {
				this.reviewCount = res;
				this.listingTabList.forEach(item => {
					const reviewCount: any = res;
					item.count = reviewCount[item.tabName];
					if (item.tabName === "request") {
						item.count = reviewCount.pending;
					}
          if(item.tabName === "completed"){
            item.count = reviewCount.cancelled + reviewCount.completed;
            if(reviewCount.Completed){
              item.count = item.count + reviewCount.Completed;
            }
          }

				});
        this.isLoading = false;
			},
      error: err => {
        this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
        this.isLoading = false;
      }
		});
	}

	ngOnInit(): void {
		this.loadTabCounts();

		this.routerSubscription = this.router.events
      .pipe(
        filter(event => event instanceof NavigationEnd && event.urlAfterRedirects.includes("operation/patient-list"))
      )
      .subscribe(() => {
        this.loadTabCounts();
      });
	}

  ngOnDestroy(): void {
    this.tabCountsSubscription?.unsubscribe();
    this.routerSubscription?.unsubscribe();
  }
}
