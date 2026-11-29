#!/bin/bash
cd /home/claude/site
python3 -u qa.py > /tmp/qa.out 2>&1
python3 -u audit.py > /tmp/audit1.out 2>&1
python3 -u audit2.py > /tmp/audit2.out 2>&1
echo done > /tmp/audits.done
