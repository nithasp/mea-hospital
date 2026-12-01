import { ComponentFixture, TestBed } from "@angular/core/testing";

import { CancelRequestedComponent } from "./cancel-requested.component";

describe("CancelRequestedComponent", () => {
	let component: CancelRequestedComponent;
	let fixture: ComponentFixture<CancelRequestedComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [CancelRequestedComponent]
		}).compileComponents();

		fixture = TestBed.createComponent(CancelRequestedComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it("should create", () => {
		expect(component).toBeTruthy();
	});
});
