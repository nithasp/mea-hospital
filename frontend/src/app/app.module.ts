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
import { NgxPermissionsModule } from "ngx-permissions";

import { HTTP_INTERCEPTORS, HttpClientModule } from "@angular/common/http";
import { APP_INITIALIZER, ErrorHandler, NgModule } from "@angular/core";
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE } from "@angular/material/core";
import { MAT_DIALOG_DEFAULT_OPTIONS, MatDialogModule } from "@angular/material/dialog";
import { MAT_SNACK_BAR_DEFAULT_OPTIONS } from "@angular/material/snack-bar";
import { MAT_MOMENT_DATE_ADAPTER_OPTIONS, MomentDateModule } from "@angular/material-moment-adapter";
import { BrowserModule } from "@angular/platform-browser";
import { BrowserAnimationsModule } from "@angular/platform-browser/animations";
import { ServiceWorkerModule } from "@angular/service-worker";
import { LayoutModule } from "@layout/layout.module";
import { HttpTokenInterceptor } from "@shared/interceptors/http.interceptors";
import { AppInitService } from "@shared/services/global-services/base/app-init.service";
import { ChunkLoadingErrorHandlerService } from "@shared/services/global-services/base/chunk-loading-error-handler.service";
import { GlobalErrorHandlerService } from "@shared/services/global-services/state/global-error-handler.service";
import { SnackbarModule } from "@ui/snackbar/snackbar.module";

import { AppComponent } from "./app.component";
import { AppRoutingModule } from "./app-routing.module";
import { TranslocoRootModule } from "./transloco-root.module";
import { CalendarModule, DateAdapter as AngularCalendarDateAdapter } from "angular-calendar";
import { adapterFactory } from "angular-calendar/date-adapters/moment";
import  _moment from "moment";
import { MY_DATE_FORMATS } from "@shared/constants/date-time";
import { CustomMomentDateAdapter } from "@shared/adapters";
import { provideEnvironmentNgxMask } from "ngx-mask";
import { SocketIoModule } from 'ngx-socket-io';

export function momentAdapterFactory() {
	return adapterFactory(_moment);
}

export function startupServiceFactory(initService: AppInitService) {
	return () => initService.loadConfigs();
}

@NgModule({
	declarations: [AppComponent],
	imports: [
		BrowserModule,
		AppRoutingModule,
		TranslocoRootModule,
		BrowserAnimationsModule,
		HttpClientModule,
		ServiceWorkerModule.register("ngsw-worker.js", { enabled: true }),
		NgxPermissionsModule.forRoot(),
		LayoutModule,
		MatDialogModule,
		SnackbarModule,
		MomentDateModule,
		CalendarModule.forRoot({ provide: AngularCalendarDateAdapter, useFactory: momentAdapterFactory }),
    SocketIoModule,
	],
	providers: [
		{
			provide: APP_INITIALIZER,
			useFactory: startupServiceFactory,
			deps: [AppInitService],
			multi: true
		},
		{
			provide: HTTP_INTERCEPTORS,
			useClass: HttpTokenInterceptor,
			multi: true
		},
		{
			provide: MAT_SNACK_BAR_DEFAULT_OPTIONS,
			useValue: {
				duration: 10000
			}
		},
		{
			provide: MAT_DIALOG_DEFAULT_OPTIONS,
			useValue: {
				hasBackdrop: true,
				closeOnNavigation: true,
				disableClose: true
			}
		},
		{
			provide: ErrorHandler,
			useClass: ChunkLoadingErrorHandlerService,
			deps: [GlobalErrorHandlerService]
		},
		{
			provide: DateAdapter,
			useClass: CustomMomentDateAdapter,
			deps: [MAT_DATE_LOCALE, MAT_MOMENT_DATE_ADAPTER_OPTIONS]
		},
		{ provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS },
		{ provide: MAT_DATE_LOCALE, useValue: "en-GB" },
		provideEnvironmentNgxMask()
	],
	bootstrap: [AppComponent]
})
export class AppModule {}
// ?
