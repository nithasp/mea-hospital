import { Component, OnInit } from "@angular/core";
import { Router, RouterModule, ActivatedRoute } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { filter, skip } from "rxjs";

@Component({
  selector: "app-patient-order-base",
  standalone: true,
  imports: [RouterModule],
  template: `<router-outlet></router-outlet>`,
})
export class PatientOrderBaseComponent extends BaseComponent implements OnInit {
	constructor(
		private _router: Router,
		private _route: ActivatedRoute,
		private _opdRequestStateService: OPDRequestStateService
	) {
		super();
	}

	ngOnInit(): void {
		if(this._opdRequestStateService.currentOPDVisit) {
			this.checkAndRedirect(this._opdRequestStateService.currentOPDVisit);
		}

		this._opdRequestStateService._currentOPDVisit$
			.pipe(skip(1), filter(Boolean), this.pickUntil())
			.subscribe({ next: res => this.checkAndRedirect(res) });
	}

	private checkAndRedirect(res: VisitViewModel) {
		if(res?.admitRequestId) {
			this._router.navigate(["ipd"], { relativeTo: this._route });
		} else {
			this._router.navigate(["opd"], { relativeTo: this._route });
		}
	}
}
