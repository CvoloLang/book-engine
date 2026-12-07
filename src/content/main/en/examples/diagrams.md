# Interactive diagrams

Book renders JSON, TOML and CVIS diagram fences using the shared Visuals library.

## CVIS

```diagram cvis
diagram "Example"
{
    node
    {
        title = "Hello";
    }
}
```

## Interactive JSON

Change the value or press Next to update the node.

```diagram json
{
  "controls": [{"kind":"number","id":"count","label":"Count","min":0,"max":4,"default":1}],
  "actions": [{"id":"next","label":"Next","updates":[{"target":"count","op":"increment"}]}],
  "body": {"kind":"node","title":{"$concat":["Count: ",{"$var":"count"}]}}
}
```

See the [project setup](../guide/setup.md) to use these diagrams in your own documentation.
