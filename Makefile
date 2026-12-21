.PHONY: build test deploy

build:
	npm run build

test:
	npm test -- --runInBand

deploy: build
	npx --yes firebase-tools@16.0.1 deploy --only hosting
