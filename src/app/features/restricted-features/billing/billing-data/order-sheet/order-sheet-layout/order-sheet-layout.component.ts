import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BaseComponent } from '@shared/components/base/base.component';
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from '@shared/constants/menu-routes';
import { VisitViewModel } from '@shared/models/view/visit.view';

@Component({
  selector: 'app-order-sheet-layout',
  templateUrl: './order-sheet-layout.component.html',
  styleUrls: ['./order-sheet-layout.component.scss'],
})
export class OrderSheetLayoutComponent extends BaseComponent implements OnInit {
  patientId: string;
  visitId : string;

  constructor(
    private route: ActivatedRoute,
		private router: Router,
  ){
    super()
  }

  ngOnInit() {
    this.route.params.pipe(this.pickUntil()).subscribe(params => {
      this.patientId = params['patientUlid'];
    })
    this.visitId = this.route.snapshot.queryParams["visitUlid"];
  }

  onVisitIdChanges(event: VisitViewModel) {
    let routeUrl;
		if (event?.admissionNo) {
			routeUrl = `/${MAIN_MENU_ROUTES.ipdNurse}/${SUB_MENU_ROUTES.ipdNursePatientList}/${event.patientIdUlid}/${event.admissionNo}/admission-note`;
		} else if (event.visitIdUlid) {
			routeUrl = `/${MAIN_MENU_ROUTES.nurseOpd}/patient-list/${event.patientIdUlid}/summary`;
		}

    const url = this.router.serializeUrl(
      this.router.createUrlTree([routeUrl], {
        queryParams: {
          visitId: event.visitIdUlid
        }
      })
    );
  
    window.open(url, '_blank');
  }
 

}


