import { BehaviorSubject } from "rxjs";

import { Injectable } from "@angular/core";
import { ORReviewsViewModel } from "@shared/models/view/or-reviews.view";

@Injectable({ providedIn: "root" })
export class ORRequestStateService {
  public _currentORrequest$ = new BehaviorSubject<ORReviewsViewModel | null>(null);
	
  get currentORrequest(): ORReviewsViewModel | null {
		return this._currentORrequest$.value;
	}

  setCurrentORrequest(currentORrequest: ORReviewsViewModel | null) {
		this._currentORrequest$.next(currentORrequest);
	}
}
