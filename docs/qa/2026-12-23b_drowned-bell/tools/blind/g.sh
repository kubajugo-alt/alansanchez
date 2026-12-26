#!/bin/bash
# g.sh '<js>'  : run js in the driver
curl -s localhost:8900 --data-binary "$1"
