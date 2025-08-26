import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PatientStatusEnum } from "@shared/enums/patient-status.enum";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";

@Injectable()
export class DeadPatientGuard extends BaseComponent implements CanActivate {
	constructor(
		private patientWrapperService: PatientWrapperService,
		private router: Router,
		private utilityService: UtilityService,
		private translocoService: TranslocoService
	) {
		super();
	}

	canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> {
		const patientIdUlid = route.paramMap.get("patientId") as string;
		return this.getPatientStatus(patientIdUlid).pipe(
			map(isDeceased => {
				if (isDeceased) {
					this.utilityService.showSnackBarCloseLabel(
						this.translocoService.translate("You cannot create a visit for deceased patient", {}, "registration"),
						"error"
					);
					this.router.navigate(["/registration/patient-list"]).then();
				}
				return !isDeceased;
			})
		);
	}

	getPatientStatus(patientIdUlid: string): Observable<boolean> {
		return this.patientWrapperService.getPatient(patientIdUlid).pipe(
			this.pickFirstOrUntil(),
			map(patientData => patientData.patientStatus === PatientStatusEnum.DECEASED)
		);
	}
}
