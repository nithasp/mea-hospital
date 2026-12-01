import { Component } from "@angular/core";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";

@Component({
	selector: "app-service-catalog",
	templateUrl: "./service-catalog.component.html",
	styleUrls: ["./service-catalog.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpServiceCatalog" }]
})
export class ServiceCatalogComponent {

  
  public toggleListUrl = [
		"/corporate-management/service-catalog/service-item"];
    
  constructor(
    public router: Router
  ){

  }
}
