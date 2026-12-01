import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { Router, UrlTree } from "@angular/router";

export function redirectToRelatedModulePath(baseUrl: string, metaData: VisitViewModel, router: Router, currentUrlTree: UrlTree): UrlTree {
	let redirectUrlTree = currentUrlTree;
	let redirectUrl, fullUrl;

	switch (baseUrl) {
		case MAIN_MENU_ROUTES.nurseOpd:
			redirectUrl = `/${MAIN_MENU_ROUTES.nurseOpd}/${SUB_MENU_ROUTES.opdNursePatientList}`;

			fullUrl = [ redirectUrl, metaData.patientIdUlid ];

			if(metaData?.admitRequestId) {
				fullUrl.push(metaData.admitRequestId+"");
			} else {
				fullUrl.push("summary");
			}

			redirectUrlTree = router.createUrlTree(fullUrl);

			redirectUrlTree.queryParams["visitId"] = metaData.visitIdUlid;
			break;

		case MAIN_MENU_ROUTES.doctorOpd:
			redirectUrl = `/${MAIN_MENU_ROUTES.doctorOpd}/${SUB_MENU_ROUTES.opdDoctorPatientList}`;

			fullUrl = [ redirectUrl, metaData.patientIdUlid ];

			if(metaData?.admitRequestId) {
				fullUrl.push(metaData.admitRequestId+"");
			} else {
				fullUrl.push("summary");
			}

			redirectUrlTree = router.createUrlTree(fullUrl);

			redirectUrlTree.queryParams["visitId"] = metaData.visitIdUlid;
			break;

		case MAIN_MENU_ROUTES.ipdNurse:
			redirectUrl = `/${MAIN_MENU_ROUTES.ipdNurse}/${SUB_MENU_ROUTES.ipdNursePatientList}`;

			fullUrl = [ redirectUrl, metaData.patientIdUlid ];

			if(metaData?.admitRequestId) {
				fullUrl.push(metaData.admitRequestId+"");
			}

			redirectUrlTree = router.createUrlTree(fullUrl);

			redirectUrlTree.queryParams["visitId"] = metaData.visitIdUlid;
			break;

		case MAIN_MENU_ROUTES.ipdDoctor:
			redirectUrl = `/${MAIN_MENU_ROUTES.ipdDoctor}/${SUB_MENU_ROUTES.ipdDoctorPatientList}`;

			fullUrl = [ redirectUrl, metaData.patientIdUlid ];

			if(metaData?.admitRequestId) {
				fullUrl.push(metaData.admitRequestId+"");
			}

			redirectUrlTree = router.createUrlTree(fullUrl);

			redirectUrlTree.queryParams["visitId"] = metaData.visitIdUlid;
			break;

		case MAIN_MENU_ROUTES.patientReview:
			redirectUrl = `/${MAIN_MENU_ROUTES.patientReview}/${SUB_MENU_ROUTES.patientReviewPatientList}`;

			fullUrl = [ redirectUrl, metaData.patientIdUlid ];

			if(metaData?.admitRequestId) {
				fullUrl.push(metaData.admitRequestId+"");
			}

			redirectUrlTree = router.createUrlTree(fullUrl);

			redirectUrlTree.queryParams["visitId"] = metaData.visitIdUlid;
			break;

		default:
			return redirectUrlTree;
	}

	return redirectUrlTree;
}
