/* eslint-disable prettier/prettier */
/*

1. Intellectual Property Ownership
ArcNovo Tech Inc owns or is the authorized licensee of all intellectual property rights related to the Software Codebase to the extent the Software Codebase have not been modified, customized, or designed for Buyer. If and to the extent Software Codebase have been or will be modified, customized, or designed by Buyer or any other party, ArcNovo Tech Inc hereby does not agrees to irrevocably assign and transfer to Buyer and does hereby assign and transfer to Buyer all of ArcNovo Tech Inc’s worldwide right, title, and interest in and to the Works for Hire (defined below) including all associated intellectual property rights. For purposes of existing Contract between ArcNovo Tech Inc and Buyer or any other pary, "Works for Hire" include all rights in ideas, inventions, works of authorship, strategies, plans and data created in or resulting from ArcNovo Tech Inc’s performance
under this Contract, including all patent rights, copyrights, rights in proprietary information, database rights, trademark rights and other intellectual property rights. All Works for Hire shall at all times be and remain the sole and exclusive property of ArcNovo Tech Inc. Buyer will have the sole right to determine the treatment of any Works for Hire, including the right to keep it as trade secret, execute and file patent applications on it, to use and disclose it without prior patent application, to file registrations for copyright or trademark in its own name, or to follow any other procedure that Buyer deems appropriate once all contractual terms are met including any outstanding payments. Buyer hereby grants a exclusive,
assignable license, which is revocable with or without cause at any time, to ArcNovo Tech Inc to use any
information, drawings, specifications, computer software, know-how and other data furnished or paid for by Buyer hereunder for the sole purpose of performing this Contract for Buyer. No licence shall be valid unless provided
in writing with specificity and signed by ArcNovo Tech Inc

2. Indemnification
Buyer shall, at its sole expense, indemnify, defend, and hold ArcNovo Tech Inc and its affiliates, employees, representatives and agents and its direct or indirect customers harmless (“Indemnified Parties”) from and
against any and all damages, legal actions, settlements, judgments, liabilities, claims, fines, penalties, costs, expenses or losses of any nature whatsoever (including all attorney’s fees), arising from or relating
to: (1) ArcNovo Tech Inc’s breach of its representations, warranties, covenants or obligations under this agreement; (2) product liability attributable to an actual or alleged defect in the design of, manufacture of, or warnings and instructions included with Software Codebase claimed to have been suffered by any person or entity; and (3) the
provision of Software Codebase by ArcNovo Tech Inc under this agreement

3. Intellectual Property Indemnification
Buyer shall, at its sole expense, defend, indemnify and hold harmless ArcNovo Tech Inc and any Indemnified Parties against any and all losses arising out of or in connection with any claim that Buyer's or Indemnitee's use or possession of the Software Codebase infringes or misappropriates the patent, copyright, trade secret or other intellectual property right of any third party. In no event shall ArcNovo Tech Inc enter into any settlement of a claim made against ArcNovo Tech Inc by Buyer or other parties.

*/

import { ngxPermissionsGuard } from "ngx-permissions";
import { CreatePasswordComponent } from "src/app/features/unrestricted-features/create-password/create-password.component";
import { ForgotPasswordComponent } from "src/app/features/unrestricted-features/forgot-password/forgot-password.component";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { ForbiddenPageComponent } from "@layout/forbidden-page/forbidden-page.component";
import { LayoutComponent } from "@layout/layout.component";
import {
	AUTH_ROUTES,
	FORBIDDEN_ROUTE,
	FORBIDDEN_URL,
	MAIN_MENU_ROUTES,
	MAIN_MENUS_KEYS
} from "@shared/constants/menu-routes";
import { RestrictedRouteGuard } from "@shared/guards/restricted-route.guard";
import { UnrestrictedRouteGuard } from "@shared/guards/unrestricted-route.guard";
import { CustomModulePreloadingStrategy } from "@shared/services/global-services/base/custom-module-preloading-strategy";

import { QueueMonitorDisplaysComponent } from "./features/unrestricted-features/queue-monitor-displays/queue-monitor-displays.component";
import { UserLoginComponent } from "./features/unrestricted-features/user-login/user-login.component";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		redirectTo: "login"
	},
	{
		path: AUTH_ROUTES.login,
		component: UserLoginComponent,
		canActivate: [UnrestrictedRouteGuard]
	},
	{
		path: AUTH_ROUTES.patientLogin,
		loadChildren: () =>
			import("./features/unrestricted-features/patient-login/patient-login.module").then(m => m.PatientLoginModule),
		canActivate: [UnrestrictedRouteGuard]
	},
	{
		path: AUTH_ROUTES.forgotPassword,
		component: ForgotPasswordComponent,
		canActivate: [UnrestrictedRouteGuard]
	},
	{
		path: `${AUTH_ROUTES.createPassword}/:token`,
		component: CreatePasswordComponent,
		canActivate: [UnrestrictedRouteGuard]
	},
	{
		path: MAIN_MENU_ROUTES.selectInstitution,
		loadComponent: () =>
			import("./features/restricted-features/institution-selection/institution-selection.component").then(
				c => c.InstitutionSelectionComponent
			),
		canActivate: [RestrictedRouteGuard],
		data: {
			institutionSelection: true
		}
	},
	{
		path: `queue-monitors/:monitorIds`,
		component: QueueMonitorDisplaysComponent
	},
	{
		path: "",
		component: LayoutComponent,
		canActivate: [RestrictedRouteGuard],
		children: [
			{
				path: FORBIDDEN_ROUTE,
				component: ForbiddenPageComponent
			},
			{
				path: MAIN_MENU_ROUTES.corpSetup,
				loadChildren: () =>
					import("./features/restricted-features/corp-setup/corp-setup.module").then(m => m.CorpSetupModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.corpSetup,
						redirectTo: FORBIDDEN_URL
					}
				}
			},
			{
				path: MAIN_MENU_ROUTES.staffManagement,
				loadChildren: () =>
					import("./features/restricted-features/staff-management/staff-management.module").then(
						m => m.StaffManagementModule
					),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.staffManagement,
						redirectTo: FORBIDDEN_URL
					}
				}
			},
			{
				path: MAIN_MENU_ROUTES.userManagement,
				loadChildren: () =>
					import("./features/restricted-features/user-management-setup/user-management-setup.module").then(
						m => m.UserManagementSetupModule
					),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.userManagement,
						redirectTo: FORBIDDEN_URL
					}
				}
			},
			{
				path: MAIN_MENU_ROUTES.facilityResource,
				loadChildren: () =>
					import("./features/restricted-features/facility-resource/facility-resource.module").then(
						m => m.FacilityResourceModule
					),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.facilityResource,
						redirectTo: FORBIDDEN_URL
					}
				}
			},
			{
				path: MAIN_MENU_ROUTES.registration,
				loadChildren: () =>
					import("./features/restricted-features/registration/registration.module").then(m => m.RegistrationModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.registration,
						redirectTo: FORBIDDEN_URL
					}
				}
			},
			{
				path: MAIN_MENU_ROUTES.patientReview,
				loadChildren: () =>
					import("./features/restricted-features/patient-review/patient-review.module").then(
						m => m.PatientReviewModule
					),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.patientReview,
						redirectTo: FORBIDDEN_URL
					}
				}
			},
			{
				path: MAIN_MENU_ROUTES.oneStopService,
				loadChildren: () =>
					import("./features/restricted-features/one-stop-service/one-stop-service.module").then(
						m => m.OneStopServiceModule
					),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.oneStopService,
						redirectTo: FORBIDDEN_URL
					}
				}
			},
			/*{
				path: MAIN_MENU_ROUTES.opd,
				loadChildren: () => import("./features/restricted-features/opd/opd.module").then(m => m.OpdModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.opd,
						redirectTo: FORBIDDEN_URL
					}
				}
			},*/
			/*{
				path: MAIN_MENU_ROUTES.nurseOpd,
				loadChildren: () =>
					import("./features/restricted-features/opd/nurse-opd/nurse-opd.module").then(m => m.NurseOpdModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.nurseOpd,
						redirectTo: FORBIDDEN_URL
					}
				}
			},
			{
				path: MAIN_MENU_ROUTES.doctorOpd,
				loadChildren: () =>
					import("./features/restricted-features/opd/doctor-opd/doctor-opd.module").then(m => m.DoctorOpdModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.doctorOpd,
						redirectTo: FORBIDDEN_URL
					}
				}
			},*/
			{
				path: MAIN_MENU_ROUTES.nurseOpd,
				loadChildren: () =>
					import("./features/restricted-features/opd/nurse-opd/nurse-opd.module").then(m => m.NurseOpdModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.nurseOpd,
						redirectTo: FORBIDDEN_URL
					}
				}
			},
			{
				path: MAIN_MENU_ROUTES.doctorOpd,
				loadChildren: () =>
					import("./features/restricted-features/opd/doctor-opd/doctor-opd.module").then(m => m.DoctorOpdModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.doctorOpd,
						redirectTo: FORBIDDEN_URL
					}
				}
			},
			{
				path: MAIN_MENU_ROUTES.ipdNurse,
				loadChildren: () =>
					import("./features/restricted-features/ipd/ipd-nurse/ipd-nurse.module").then(m => m.IpdNurseModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.ipdNurse,
						redirectTo: FORBIDDEN_URL
					}
				}
			},
			{
				path: MAIN_MENU_ROUTES.ipdDoctor,
				loadChildren: () =>
					import("./features/restricted-features/ipd/ipd-doctor/ipd-doctor.module").then(m => m.IpdDoctorModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.ipdDoctor,
						redirectTo: FORBIDDEN_URL
					}
				}
			},
			{
				path: MAIN_MENU_ROUTES.patientRelations,
				loadChildren: () =>
					import("./features/restricted-features/patient-relations/patient-relations.module").then(
						m => m.PatientRelationsModule
					),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.patientRelations,
						redirectTo: FORBIDDEN_URL
					}
				}
			},
			{
				path: MAIN_MENU_ROUTES.appointment,
				loadChildren: () =>
					import("./features/restricted-features/appointment-v2/appointment-v2.module").then(
						m => m.AppointmentV2Module
					),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.appointment,
						redirectTo: FORBIDDEN_URL
					}
				}
			},
			{
				path: MAIN_MENU_ROUTES.radiology,
				loadChildren: () =>
					import("./features/restricted-features/radiology/radiology.module").then(m => m.RadiologyModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.radiology,
						redirectTo: FORBIDDEN_URL
					}
				}
			},
			{
				path: MAIN_MENU_ROUTES.queue,
				loadChildren: () => import("./features/restricted-features/queue/queue.module").then(m => m.QueueModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.queue,
						redirectTo: FORBIDDEN_URL
					}
				}
			},
			{
				path: MAIN_MENU_ROUTES.lab,
				loadChildren: () => import("./features/restricted-features/lab/lab.module").then(m => m.LabModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.lab,
						redirectTo: FORBIDDEN_URL
					}
				}
			},
			{
				path: MAIN_MENU_ROUTES.corporateManagement,
				loadChildren: () =>
					import("./features/restricted-features/corporate-management/corporate-management.module").then(
						m => m.CorporateManagementModule
					),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.corporateManagement,
						redirectTo: FORBIDDEN_URL
					}
				}
			},
			{
				path: MAIN_MENU_ROUTES.patientReferral,
				loadChildren: () =>
					import("./features/restricted-features/patient-referral/patient-referral.module").then(
						m => m.PatientReferralModule
					),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.patientReferral,
						redirectTo: FORBIDDEN_URL
					}
				}
			},
			{
				path: MAIN_MENU_ROUTES.socialWork,
				loadChildren: () =>
					import("./features/restricted-features/social-work/social-work.module").then(m => m.SocialWorkModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.socialWork,
						redirectTo: FORBIDDEN_URL
					}
				}
			},
			{
				path: MAIN_MENU_ROUTES.requisition,
				loadChildren: () =>
					import("./features/restricted-features/requisition/requisition.module").then(m => m.RequisitionModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.requisition,
						redirectTo: FORBIDDEN_URL
					}
				}
			},
			{
				path: MAIN_MENU_ROUTES.healthPromotion,
				loadChildren: () =>
					import("./features/restricted-features/health-promotion/health-promotion.module").then(
						m => m.HealthPromotionModule
					),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.healthPromotion,
						redirectTo: FORBIDDEN_URL
					}
				}
			},
			{
				path: MAIN_MENU_ROUTES.setting,
				loadChildren: () => import("./features/restricted-features/setting/setting.module").then(m => m.SettingModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.setting,
						redirectTo: FORBIDDEN_URL
					}
				}
			},
			{
				path: MAIN_MENU_ROUTES.payerType,
				loadChildren: () =>
					import("./features/restricted-features/payer-type/payer-type.module").then(m => m.PayerTypeModule),
				// Need to checks in DB
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.payerType,
						redirectTo: FORBIDDEN_URL
					}
				}
			},
			{
				path: MAIN_MENU_ROUTES.operation,
				loadChildren: () =>
					import("./features/restricted-features/operation/operation.module").then(m => m.OperationModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.operation,
						redirectTo: FORBIDDEN_URL
					}
				}
			},
			{
				path: MAIN_MENU_ROUTES.nutritionMeal,
				loadChildren: () =>
					import("./features/restricted-features/nutrition-meal/nutrition-meal.module").then(
						m => m.NutritionMealModule
					),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						redirectTo: FORBIDDEN_URL
					}
				}
			},
			{
				path: MAIN_MENU_ROUTES.wardSetup,
				loadChildren: () =>
					import("./features/restricted-features/ward-setup/ward-setup.module").then(m => m.WardSetupModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.wardSetup,
						redirectTo: FORBIDDEN_URL
					}
				}
			},
			{
				path: MAIN_MENU_ROUTES.checkUp,
				loadChildren: () =>
					import("./features/restricted-features/check-up/check-up.module").then(m => m.CheckUpModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.checkUp,
						redirectTo: FORBIDDEN_URL
					}
				}
			},
			{
				path: MAIN_MENU_ROUTES.admissionCenter,
				loadChildren: () =>
					import("./features/restricted-features/admission-center/admission-center.module").then(
						m => m.AdmissionCenterModule
					),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.admissionCenter,
						redirectTo: FORBIDDEN_URL
					}
				}
			},
			{
				path: MAIN_MENU_ROUTES.pharmacy,
				loadChildren: () =>
					import("./features/restricted-features/pharmacy/pharmacy.module").then(m => m.PharmacyModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.pharmacy,
						redirectTo: FORBIDDEN_URL
					}
				}
			},
			{
				path: MAIN_MENU_ROUTES.report,
				loadChildren: () => import("./features/restricted-features/report/report.module").then(m => m.ReportModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.report,
						redirectTo: FORBIDDEN_URL
					}
				}
			},
			{
				path: MAIN_MENU_ROUTES.inventoryMaster,
				loadChildren: () =>
					import("./features/restricted-features/inventory-master/inventory-master.module").then(
						m => m.InventoryMasterModule
					),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.inventoryMaster,
						redirectTo: FORBIDDEN_URL
					}
				}
			},
			{
				path: MAIN_MENU_ROUTES.billing,
				loadChildren: () => import("./features/restricted-features/billing/billing.module").then(m => m.BillingModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.billing,
						redirectTo: FORBIDDEN_URL
					}
				}
			},
			{
				path: MAIN_MENU_ROUTES.inventory,
				loadChildren: () =>
					import("./features/restricted-features/inventory/inventory.module").then(m => m.InventoryModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.inventory,
						redirectTo: FORBIDDEN_URL
					}
				}
			},
			{
				path: MAIN_MENU_ROUTES.procurement,
				loadChildren: () =>
					import("./features/restricted-features/procurement/procurement.module").then(m => m.ProcurementModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: MAIN_MENUS_KEYS.procurement,
						redirectTo: FORBIDDEN_URL
					}
				}
			}
		]
	},
	{
		path: "design-system",
		loadChildren: () => import("./features/design-system/design-system.module").then(m => m.DesignSystemModule)
	},
	{
		path: "**",
		redirectTo: "login"
	}
];

@NgModule({
	imports: [
		RouterModule.forRoot(routes, {
			preloadingStrategy: CustomModulePreloadingStrategy,
			paramsInheritanceStrategy: "always"
		})
	],
	exports: [RouterModule]
})
export class AppRoutingModule {}
