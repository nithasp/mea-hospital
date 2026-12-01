import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { TRANSLOCO_SCOPE} from "@jsverse/transloco";

@Component({
  selector: 'app-opd-billing-layout',
  templateUrl: './opd-billing-layout.component.html',
  styleUrls: ['./opd-billing-layout.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "billing" }]
})
export class OpdBillingLayoutComponent {

  public toggleListUrl = [
		"/billing/opd-billing/ongoing",
    "/billing/opd-billing/ready-for-billing",
    "/billing/opd-billing/completed"

	];

  public listingTabList: Array<{ tabName: string; icon: string; path: string }> = [
		{
			tabName: "Ongoing",
			icon: "verify",
			path: "/billing/opd-billing/ongoing"
		},
		{
			tabName: "Ready for billing",
			icon: "doctor",
			path: "/billing/opd-billing/ready-for-billing"
		},
    {
			tabName: "Completed",
			icon: "completed-queue",
			path: "/billing/opd-billing/completed"
		}
	];

  constructor(
    public router: Router,
  ){
    
  }
}
