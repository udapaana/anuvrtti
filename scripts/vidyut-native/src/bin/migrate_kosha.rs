//! Brings data-0.4.0's kosha registry to the format of the pinned vidyut-kosha.
//!
//!     migrate-kosha <registry.msgpack in> <registry.msgpack out>
//!
//! The registry is a msgpack array whose enums are stored by name, so the
//! upgrade is mechanical. Two record types gained fields after the data
//! release, and only those are touched:
//!
//! - each dhātu (`{"Mula": [aupadeshika, gana, antargana, sanadi, prefixes]}`)
//!   gained `gatis` and `artha` at the end (vidyut #278): empty and none;
//! - each dhātu's metadata (`[clean_text, artha_sa, ...]`) gained `code` after
//!   `clean_text` (vidyut #222): none.
//!
//! Every other table, and padas.fst, is kept byte for byte. Why not rebuild the
//! kosha at the pin instead: see scripts/build-vidyut-native.sh.
use rmpv::Value;
use std::fs::File;
use std::io::{BufReader, BufWriter};

fn array<'a>(v: &'a mut Value, what: &str) -> &'a mut Vec<Value> {
    match v {
        Value::Array(a) => a,
        _ => panic!("{what}: expected an array"),
    }
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let (src, dst) = match &args[..] {
        [_, src, dst] => (src, dst),
        _ => panic!("usage: migrate-kosha <in> <out>"),
    };
    let mut r = BufReader::new(File::open(src).expect("open input"));
    let mut reg = rmpv::decode::read_value(&mut r).expect("read registry");
    let tables = array(&mut reg, "registry");
    assert_eq!(tables.len(), 8, "registry layout changed: expected 8 tables");

    let (mut dhatus, mut metas) = (0, 0);
    for d in array(&mut tables[2], "dhatus") {
        let Value::Map(map) = d else { panic!("dhatu: expected a tagged enum") };
        let (tag, body) = &mut map[0];
        assert_eq!(tag.as_str(), Some("Mula"), "a non-mula dhatu in the registry");
        let fields = array(body, "Muladhatu");
        assert_eq!(fields.len(), 5, "Muladhatu not in the data-0.4.0 shape");
        fields.push(Value::Array(vec![]));
        fields.push(Value::Nil);
        dhatus += 1;
    }
    for m in array(&mut tables[3], "dhatu metas") {
        let fields = array(m, "DhatuMeta");
        assert_eq!(fields.len(), 7, "DhatuMeta not in the data-0.4.0 shape");
        fields.insert(1, Value::Nil);
        metas += 1;
    }

    let mut w = BufWriter::new(File::create(dst).expect("create output"));
    rmpv::encode::write_value(&mut w, &reg).expect("write registry");
    eprintln!("migrated {dhatus} dhatus, {metas} dhatu metas");
}
