import { Injectable } from "@angular/core";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";

@Injectable()
export class OneStopServiceHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}
}
