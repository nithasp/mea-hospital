import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { OneStopServiceRoutingModule } from "./one-stop-service-routing.module";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { OneStopServiceHttpService } from "@shared/services/local-services/http/one-stop-service-http.service";
import { OneStopServiceWrapperService } from "@shared/services/local-services/wrapper/one-stop-service-wrapper.service";

@NgModule({
	imports: [CommonModule, OneStopServiceRoutingModule],
	declarations: [],
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "oneStopService" },
		OneStopServiceWrapperService,
		OneStopServiceHttpService
	]
})
export class OneStopServiceModule {}
