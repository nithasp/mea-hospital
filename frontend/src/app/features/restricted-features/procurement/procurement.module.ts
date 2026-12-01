import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ProcurementRoutingModule } from "./procurement-routing.module";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { ProcurementIncomingPrHttpService } from "@shared/services/local-services/http/procurement-incoming-pr-http.service";
import { ProcurementIncomingPrWrapperService } from "@shared/services/local-services/wrapper/procurement-incoming-pr.service";

@NgModule({
	imports: [CommonModule, ProcurementRoutingModule],
	declarations: [],
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "procurement" },
		ProcurementIncomingPrWrapperService,
		ProcurementIncomingPrHttpService
	]
})
export class ProcurementModule {}
